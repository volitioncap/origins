/**
 * Cloudflare Worker: Origins registration endpoint.
 *
 * One request registers a group: the main attendee (full details) plus up to
 * MAX_ATTENDEES - 1 guests (name, email and attendance only). Prices live only
 * here; the public page shows none. The response carries the cost breakdown and
 * bank details for the "Complete your registration" page.
 *
 * The same field set is used for:
 *  - validation (required fields and allowed option values)
 *  - the Google Sheet rows (one per attendee, sharing one reference)
 *  - the email to the main attendee and the internal copy
 *
 * All follow-up goes to the main attendee. Guests receive no email.
 *
 * Secrets / vars (set with `wrangler secret put` or in wrangler.jsonc vars):
 *  GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY, RESEND_API_KEY, INFO_EMAIL, MAIL_FROM
 */

import { ALDER_GTBANK_NAIRA_ACCOUNT, ALDER_USD_ACCOUNT, ALDER_ZELLE_EMAIL } from "./static-data";
import { originsRegistrationEmail, adminEmail, type DonationBankAccount } from "./email-templates";
import {
  BUNDLE_DISCOUNT,
  EMPLOYMENT_LEVEL_OPTIONS,
  GENDER_OPTIONS,
  getOriginsPrice,
  GROUP_DISCOUNT,
  MAX_ATTENDEES,
  OCCUPATION_OPTIONS,
  ORIGINS_ATTENDANCE_LABELS,
  ORIGINS_COHORT_IDS,
  ORIGINS_COHORTS,
  SOURCE_OPTIONS,
  type OriginsAttendanceType,
  type OriginsCohortId,
} from "./origins";
import { sendNotificationEmail } from "./mail";
import { getSheetsAccessToken, ensureOriginsTabExists, appendRow, quoteTab } from "./sheets";

export interface Env {
  ASSETS: Fetcher; // auto-provided when [assets] is configured — serves static files
  GOOGLE_CLIENT_EMAIL: string;
  GOOGLE_PRIVATE_KEY: string;
  RESEND_API_KEY: string;
  INFO_EMAIL: string;
  MAIL_FROM: string;
  ALLOWED_ORIGIN?: string;
}

type Currency = "USD" | "NGN";

/**
 * The sheet header, in the same order as the row written below. Columns A and N
 * are written blank (kept from the original layout so existing rows stay
 * aligned). The last three columns are new and only describe groups.
 */
const ORIGINS_SHEET_COLUMNS = [
  "",
  "Name",
  "Email",
  "Phone",
  "Gender",
  "Occupation",
  "Employment Level",
  "Location",
  "Company",
  "Role",
  "How Heard",
  "Attendance Type",
  "Ticket",
  "",
  "Currency",
  "Total",
  "Payment Status",
  "Reference",
  "Submitted At",
  "Group Size",
  "Lead Attendee",
  "Lead Email",
] as const;

/** The main attendee. Only these fields are read from the request. */
interface Registration {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  phoneCountryCode: string;
  gender: string;
  occupation: string;
  employmentLevel: string;
  company: string;
  role: string;
  city: string;
  country: string;
  attendanceType: OriginsAttendanceType;
  currency: Currency;
  source: string;
  /** Old single-attendee form: true for each half of a 2-in-1 bundle. */
  legacyBundle: boolean;
  cohortId: OriginsCohortId;
  guests: Guest[];
}

/** An additional attendee: name, email and attendance only. */
interface Guest {
  firstName: string;
  lastName: string;
  email: string;
  attendanceType: OriginsAttendanceType;
}

// ---------- helpers ----------------------------------------------------------

const corsHeaders = (origin: string) => ({
  "access-control-allow-origin": origin,
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "content-type",
});

const json = (body: unknown, status = 200, origin = "*") =>
  // 204 responses must not carry a body, or the Response constructor throws.
  status === 204
    ? new Response(null, { status, headers: corsHeaders(origin) })
    : new Response(JSON.stringify(body), {
        status,
        headers: { "content-type": "application/json", ...corsHeaders(origin) },
      });

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isAttendance = (v: unknown): v is OriginsAttendanceType => v === "in-person" || v === "virtual";

/** Reads only the form fields, checks them, and returns a clean Registration. */
function parseForm(body: any): { ok: true; data: Registration } | { ok: false; message: string } {
  const issues: string[] = [];

  const firstName = str(body?.firstName);
  const lastName = str(body?.lastName);
  const email = str(body?.email);
  const phone = str(body?.phone, 30);
  const gender = str(body?.gender);
  const occupation = str(body?.occupation);
  const employmentLevel = str(body?.employmentLevel);
  const city = str(body?.city);
  const country = str(body?.country);
  const source = str(body?.source);

  if (!firstName) issues.push("First name is required");
  if (!lastName) issues.push("Last name is required");
  if (!EMAIL_RE.test(email)) issues.push("A valid email is required");
  if (phone.replace(/\D/g, "").length < 6) issues.push("Phone number is required");
  if (!(GENDER_OPTIONS as readonly string[]).includes(gender)) issues.push("Gender is required");
  if (!(OCCUPATION_OPTIONS as readonly string[]).includes(occupation)) issues.push("Occupation is required");
  if (occupation === "Employed" && !(EMPLOYMENT_LEVEL_OPTIONS as readonly string[]).includes(employmentLevel)) {
    issues.push("Employment level is required");
  }
  if (!city) issues.push("City is required");
  if (!country) issues.push("Country is required");
  if (!(SOURCE_OPTIONS as readonly string[]).includes(source)) issues.push("How did you hear about us is required");

  const attendanceType = body?.attendanceType;
  if (!isAttendance(attendanceType)) issues.push("Invalid attendance type");

  const currency = body?.currency;
  if (currency !== "USD" && currency !== "NGN") issues.push("Invalid currency");

  const cohortRaw = body?.cohortId;
  if (!(ORIGINS_COHORT_IDS as readonly string[]).includes(cohortRaw)) issues.push("Invalid cohort");

  // Guests: optional, capped so the whole group is at most MAX_ATTENDEES.
  const rawGuests: unknown[] = Array.isArray(body?.guests) ? body.guests : [];
  if (rawGuests.length > MAX_ATTENDEES - 1) {
    issues.push(`You can register up to ${MAX_ATTENDEES} people at once. For larger groups, email info@sonderplace.com`);
  }
  const guests: Guest[] = [];
  rawGuests.slice(0, MAX_ATTENDEES - 1).forEach((g: any, i) => {
    const n = i + 2;
    const guest = {
      firstName: str(g?.firstName),
      lastName: str(g?.lastName),
      email: str(g?.email),
      attendanceType: g?.attendanceType,
    };
    if (!guest.firstName) issues.push(`Attendee ${n}: first name is required`);
    if (!guest.lastName) issues.push(`Attendee ${n}: last name is required`);
    if (!EMAIL_RE.test(guest.email)) issues.push(`Attendee ${n}: a valid email is required`);
    if (!isAttendance(guest.attendanceType)) issues.push(`Attendee ${n}: invalid attendance type`);
    guests.push(guest as Guest);
  });

  if (issues.length) return { ok: false, message: issues.join(", ") };

  return {
    ok: true,
    data: {
      firstName,
      lastName,
      email,
      phone,
      phoneCountryCode: str(body?.phoneCountryCode, 8),
      gender,
      occupation,
      employmentLevel: occupation === "Employed" ? employmentLevel : "",
      company: str(body?.company),
      role: str(body?.role),
      city,
      country,
      attendanceType,
      currency,
      source,
      legacyBundle: guests.length === 0 && body?.bundle === true,
      cohortId: cohortRaw,
      guests,
    },
  };
}

const formatUSD = (v: number) =>
  `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const formatNGN = (v: number) =>
  `₦${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const toBankAccount = (
  label: string,
  account: typeof ALDER_USD_ACCOUNT | typeof ALDER_GTBANK_NAIRA_ACCOUNT,
): DonationBankAccount => ({
  label,
  accountName: account.accountName,
  accountNumber: account.accountNumber,
  bankName: account.bankName.trim(),
  routingNumber: "routingNumber" in account ? (account as any).routingNumber : undefined,
  currency: account.currency,
});

function buildBankDetails(currency: Currency, paymentReference: string) {
  if (currency === "NGN") {
    return {
      paymentReference,
      accounts: [toBankAccount("GTBank (Naira)", ALDER_GTBANK_NAIRA_ACCOUNT)],
    };
  }
  return {
    paymentReference,
    accounts: [
      toBankAccount("US ACH", ALDER_USD_ACCOUNT),
      {
        label: "Zelle",
        accountName: ALDER_USD_ACCOUNT.accountName,
        bankName: "Zelle",
        email: ALDER_ZELLE_EMAIL,
        currency: "USD",
      } as DonationBankAccount,
    ],
  };
}

// ---------- handler ----------------------------------------------------------

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    // Static assets serve GET/HEAD (and OPTIONS preflight). Only the form POST
    // is handled by this Worker; everything else falls through to assets.
    const url = new URL(request.url);
    const origin = env.ALLOWED_ORIGIN ?? "*";

    // Pass all non-/submit requests to static assets
    if (url.pathname !== "/submit") {
      return env.ASSETS.fetch(request);
    }

    if (request.method === "OPTIONS") {
      return json({}, 204, origin);
    }

    if (request.method !== "POST") {
      return json({ success: false, message: "Method not allowed." }, 405, origin);
    }

    let body: any;
    try {
      body = await request.json();
    } catch {
      return json({ success: false, message: "Invalid payload." }, 400, origin);
    }

    const parsed = parseForm(body);
    if (!parsed.ok) return json({ success: false, message: parsed.message }, 400, origin);
    const r = parsed.data;

    const cohort = ORIGINS_COHORTS[r.cohortId];
    if (!cohort.registrationOpen) {
      return json({ success: false, message: "Registration for Origins is closed." }, 403, origin);
    }
    const everyone = [
      { firstName: r.firstName, lastName: r.lastName, email: r.email, attendanceType: r.attendanceType },
      ...r.guests,
    ];
    if (!cohort.inPersonOpen && everyone.some((a) => a.attendanceType === "in-person")) {
      return json({ success: false, message: "In-person registration is closed." }, 403, origin);
    }

    // Amounts. Each attendee's ticket at list price, then the group discount on
    // the subtotal when two or more people register together.
    const formatAmount = r.currency === "NGN" ? formatNGN : formatUSD;
    const groupSize = everyone.length;
    const attendees = everyone.map((a, i) => {
      const amount = getOriginsPrice(a.attendanceType, r.currency);
      return {
        name: `${a.firstName} ${a.lastName}`,
        email: a.email,
        isLead: i === 0,
        attendanceType: a.attendanceType,
        attendanceLabel: ORIGINS_ATTENDANCE_LABELS[a.attendanceType],
        amount,
        amountLabel: formatAmount(amount),
      };
    });
    const subtotal = attendees.reduce((sum, a) => sum + a.amount, 0);
    const discountRate = groupSize >= 2 ? GROUP_DISCOUNT : r.legacyBundle ? BUNDLE_DISCOUNT : 0;
    const discount = Math.round(subtotal * discountRate);
    const totalAmount = subtotal - discount;
    const totalLabel = formatAmount(totalAmount);
    const discountLabel = discount
      ? groupSize >= 2
        ? `Group discount (${discountRate * 100}% for ${groupSize} people)`
        : `2-in-1 Bundle discount (${discountRate * 100}%)`
      : "";

    const reference = `ORIGINS-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;

    const basketLines = [
      ...attendees.map((a) => ({
        label: `${a.name} – ${a.attendanceLabel}`,
        amountLabel: a.amountLabel,
      })),
      ...(discount ? [{ label: discountLabel, amountLabel: `−${formatAmount(discount)}` }] : []),
    ];

    // Form fields shown in the email. Only fields the form asked for.
    const details = [
      { label: "Email", value: r.email },
      { label: "Phone", value: r.phoneCountryCode ? `${r.phoneCountryCode} ${r.phone}` : r.phone },
      { label: "Gender", value: r.gender },
      { label: "Occupation", value: r.occupation },
      ...(r.employmentLevel ? [{ label: "Employment level", value: r.employmentLevel }] : []),
      ...(r.company ? [{ label: "Company", value: r.company }] : []),
      ...(r.role ? [{ label: "Role", value: r.role }] : []),
      { label: "City", value: r.city },
      { label: "Country", value: r.country },
      { label: "How you heard about us", value: r.source },
    ];

    const submittedAt = new Date().toISOString();
    const leadName = `${r.firstName} ${r.lastName}`;
    const ticketLabel = groupSize >= 2 ? `Group of ${groupSize}` : r.legacyBundle ? "2-in-1 Bundle" : "Individual";

    // 1. Save one row per attendee, all sharing the reference. The group total
    //    sits on the main attendee's row only, so revenue isn't counted twice.
    //    A failure is logged and does not block the response.
    try {
      const token = await getSheetsAccessToken(env.GOOGLE_CLIENT_EMAIL, env.GOOGLE_PRIVATE_KEY);
      await ensureOriginsTabExists(token, cohort.sheetTab, ORIGINS_SHEET_COLUMNS);
      const lastCol = String.fromCharCode("A".charCodeAt(0) + ORIGINS_SHEET_COLUMNS.length - 1);
      const leadRow = [
        "",
        leadName,
        r.email,
        r.phoneCountryCode ? `${r.phoneCountryCode} ${r.phone}` : r.phone,
        r.gender,
        r.occupation,
        r.employmentLevel,
        r.city + ", " + r.country,
        r.company,
        r.role,
        r.source,
        ORIGINS_ATTENDANCE_LABELS[r.attendanceType],
        ticketLabel,
        "",
        r.currency,
        totalLabel,
        "Awaiting Bank Transfer",
        reference,
        submittedAt,
        groupSize,
        leadName,
        r.email,
      ];
      const guestRows = attendees.slice(1).map((a) => [
        "",
        a.name,
        a.email,
        "", "", "", "", "", "", "",
        "",
        a.attendanceLabel,
        ticketLabel,
        "",
        r.currency,
        "",
        "Awaiting Bank Transfer (lead pays)",
        reference,
        submittedAt,
        groupSize,
        leadName,
        r.email,
      ]);
      await appendRow(token, `${quoteTab(cohort.sheetTab)}!A:${lastCol}`, [leadRow, ...guestRows]);
    } catch (err) {
      console.error("Error saving Origins registration to Google Sheet:", err);
    }

    const bankDetails = buildBankDetails(r.currency, reference);
    const dateLabel = cohort.dateRangeLabel;
    const attendeeSummary = attendees.map((a) => ({ name: a.name, email: a.email, attendanceLabel: a.attendanceLabel }));

    const attendeeEmail = originsRegistrationEmail({
      firstName: r.firstName,
      lastName: r.lastName,
      attendanceTypeLabel: groupSize >= 2 ? `${groupSize} attendees` : ORIGINS_ATTENDANCE_LABELS[r.attendanceType],
      attendees: attendeeSummary,
      basketLines,
      totalLabel,
      currency: r.currency,
      reference,
      dateLabel,
      bankDetails,
      details,
    });

    const notifyAdmin = adminEmail({
      firstName: r.firstName,
      lastName: r.lastName,
      attendanceTypeLabel: groupSize >= 2 ? `Group of ${groupSize}` : ORIGINS_ATTENDANCE_LABELS[r.attendanceType],
      attendees: attendeeSummary,
      basketLines,
      totalLabel,
      currency: r.currency,
      reference,
    });

    // 2. Emails are sent after the response, so a slow or failed send never
    //    turns a saved registration into an error. Only the main attendee is
    //    emailed; guests get no messages.
    ctx.waitUntil(
      (async () => {
        try {
          await Promise.all([
            sendNotificationEmail(env, {
              subject: attendeeEmail.subject,
              html: attendeeEmail.html,
              to: r.email,
              replyTo: env.INFO_EMAIL,
            }),
            sendNotificationEmail(env, {
              subject: `New Origins registration — ${leadName}${groupSize >= 2 ? ` + ${groupSize - 1}` : ""} (${totalLabel})`,
              html: notifyAdmin.html,
              to: env.INFO_EMAIL,
            }),
          ]);
        } catch (err) {
          console.error("Error sending Origins registration email:", err, { reference });
        }
      })(),
    );

    return json(
      {
        success: true,
        reference,
        currency: r.currency,
        dateLabel,
        leadEmail: r.email,
        attendees: attendees.map((a) => ({
          name: a.name,
          isLead: a.isLead,
          attendanceLabel: a.attendanceLabel,
          amountLabel: a.amountLabel,
        })),
        subtotalLabel: formatAmount(subtotal),
        discountLabel,
        discountAmountLabel: discount ? `−${formatAmount(discount)}` : "",
        totalAmount,
        totalLabel,
        bankDetails,
      },
      200,
      origin,
    );
  },
};
