/**
 * Cloudflare Worker: Origins registration endpoint.
 *
 * Registration happens in two steps:
 *
 *  1. POST /submit — the form. The main attendee (full details) plus up to
 *     MAX_ATTENDEES - 1 guests (name, email and attendance only). The group is
 *     saved to the Google Sheet straight away, so we have the lead even if they
 *     never reach payment, and the response carries a signed token.
 *  2. POST /payment — the payment step. The token plus the chosen currency.
 *     Prices are worked out here (the public page shows none), the sheet rows
 *     get the currency and total, and the main attendee is emailed the cost
 *     breakdown and bank details. Choosing again (changing currency) repeats it.
 *
 * A /submit request that already carries a currency (the previous one-step
 * form) does both steps at once, so the old site keeps working mid-deploy.
 *
 * All follow-up goes to the main attendee. Guests receive no email.
 *
 * Secrets / vars (set with `wrangler secret put` or in wrangler.jsonc vars):
 *  GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY, RESEND_API_KEY, INFO_EMAIL, MAIL_FROM,
 *  REGISTRATION_TOKEN_SECRET (optional; signs step-1 tokens, falls back to the
 *  Google private key so a deploy without it still works)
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
import { getSheetsAccessToken, ensureOriginsTabExists, appendRow, updateRange, quoteTab } from "./sheets";
import { signToken, verifyToken, type RegistrationToken } from "./token";

export interface Env {
  ASSETS: Fetcher; // auto-provided when [assets] is configured — serves static files
  GOOGLE_CLIENT_EMAIL: string;
  GOOGLE_PRIVATE_KEY: string;
  RESEND_API_KEY: string;
  INFO_EMAIL: string;
  MAIL_FROM: string;
  ALLOWED_ORIGIN?: string;
  REGISTRATION_TOKEN_SECRET?: string;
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
  /** Only set by the old one-step form. The new form picks it on the payment step. */
  currency: Currency | null;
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
  vary: "Origin",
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

  const currency = body?.currency ?? null;
  if (currency !== null && currency !== "USD" && currency !== "NGN") issues.push("Invalid currency");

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

// ---------- pricing -----------------------------------------------------------

/** The cost breakdown for a group in one currency. Prices exist only here. */
function quote(token: RegistrationToken, currency: Currency, legacyBundle = false) {
  const formatAmount = currency === "NGN" ? formatNGN : formatUSD;
  const groupSize = token.attendees.length;
  const attendees = token.attendees.map((a, i) => {
    const amount = getOriginsPrice(a.attendanceType, currency);
    return {
      name: a.name,
      email: a.email,
      isLead: i === 0,
      attendanceLabel: ORIGINS_ATTENDANCE_LABELS[a.attendanceType],
      amount,
      amountLabel: formatAmount(amount),
    };
  });
  const subtotal = attendees.reduce((sum, a) => sum + a.amount, 0);
  const discountRate = groupSize >= 2 ? GROUP_DISCOUNT : legacyBundle ? BUNDLE_DISCOUNT : 0;
  const discount = Math.round(subtotal * discountRate);
  const totalAmount = subtotal - discount;
  const discountLabel = discount
    ? groupSize >= 2
      ? `Group discount (${discountRate * 100}% for ${groupSize} people)`
      : `2-in-1 Bundle discount (${discountRate * 100}%)`
    : "";
  return {
    attendees,
    groupSize,
    subtotalLabel: formatAmount(subtotal),
    discountLabel,
    discountAmountLabel: discount ? `−${formatAmount(discount)}` : "",
    totalAmount,
    totalLabel: formatAmount(totalAmount),
    basketLines: [
      ...attendees.map((a) => ({ label: `${a.name} – ${a.attendanceLabel}`, amountLabel: a.amountLabel })),
      ...(discount ? [{ label: discountLabel, amountLabel: `−${formatAmount(discount)}` }] : []),
    ],
  };
}

const tokenSecret = (env: Env) => env.REGISTRATION_TOKEN_SECRET || env.GOOGLE_PRIVATE_KEY || "";

const ticketLabelFor = (groupSize: number, legacyBundle: boolean) =>
  groupSize >= 2 ? `Group of ${groupSize}` : legacyBundle ? "2-in-1 Bundle" : "Individual";

// ---------- step 1: save the registration -------------------------------------

async function register(r: Registration, env: Env, ctx: ExecutionContext, origin: string) {
  const cohort = ORIGINS_COHORTS[r.cohortId];
  if (!cohort.registrationOpen) {
    return { error: json({ success: false, message: "Registration for Origins is closed." }, 403, origin) };
  }
  const everyone = [
    { firstName: r.firstName, lastName: r.lastName, email: r.email, attendanceType: r.attendanceType },
    ...r.guests,
  ];
  if (!cohort.inPersonOpen && everyone.some((a) => a.attendanceType === "in-person")) {
    return { error: json({ success: false, message: "In-person registration is closed." }, 403, origin) };
  }

  const reference = `ORIGINS-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
  const submittedAt = new Date().toISOString();
  const leadName = `${r.firstName} ${r.lastName}`;
  const groupSize = everyone.length;
  const ticketLabel = ticketLabelFor(groupSize, r.legacyBundle);
  const attendees = everyone.map((a) => ({
    name: `${a.firstName} ${a.lastName}`,
    email: a.email,
    attendanceType: a.attendanceType,
  }));

  // One row per attendee, sharing the reference. Currency and total are filled
  // in on the payment step. A failure is logged and does not block the response.
  let rows: RegistrationToken["rows"] = null;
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
      "",
      "",
      "Awaiting payment step",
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
      "", "", "", "", "", "", "", "",
      ORIGINS_ATTENDANCE_LABELS[a.attendanceType],
      ticketLabel,
      "",
      "",
      "",
      "Awaiting payment step (lead pays)",
      reference,
      submittedAt,
      groupSize,
      leadName,
      r.email,
    ]);
    rows = await appendRow(token, `${quoteTab(cohort.sheetTab)}!A:${lastCol}`, [leadRow, ...guestRows]);
  } catch (err) {
    console.error("Error saving Origins registration to Google Sheet:", err, { reference });
  }

  // Tell the team straight away, so a registrant who stops before payment
  // can still be followed up.
  const notifyAdmin = adminEmail({
    firstName: r.firstName,
    lastName: r.lastName,
    attendanceTypeLabel: groupSize >= 2 ? `Group of ${groupSize}` : ORIGINS_ATTENDANCE_LABELS[r.attendanceType],
    attendees: attendees.map((a) => ({
      name: a.name,
      email: a.email,
      attendanceLabel: ORIGINS_ATTENDANCE_LABELS[a.attendanceType],
    })),
    basketLines: [],
    totalLabel: "Pending",
    currency: "Payment step not completed yet",
    reference,
  });
  ctx.waitUntil(
    sendNotificationEmail(env, {
      subject: `New Origins registration — ${leadName}${groupSize >= 2 ? ` + ${groupSize - 1}` : ""}`,
      html: notifyAdmin.html,
      to: env.INFO_EMAIL,
    }).catch((err) => console.error("Error sending Origins admin email:", err, { reference })),
  );

  const payload: RegistrationToken = {
    ref: reference,
    cohortId: r.cohortId,
    lead: { firstName: r.firstName, lastName: r.lastName, email: r.email },
    attendees,
    rows,
    iat: Math.floor(Date.now() / 1000),
  };
  return { payload };
}

// ---------- step 2: payment details ------------------------------------------

async function issuePayment(
  t: RegistrationToken,
  currency: Currency,
  env: Env,
  ctx: ExecutionContext,
  legacyBundle = false,
) {
  const cohort = ORIGINS_COHORTS[t.cohortId];
  const q = quote(t, currency, legacyBundle);
  const bankDetails = buildBankDetails(currency, t.ref);

  // Fill in the currency, total and status on the rows from step 1.
  if (t.rows) {
    try {
      const token = await getSheetsAccessToken(env.GOOGLE_CLIENT_EMAIL, env.GOOGLE_PRIVATE_KEY);
      const values = t.attendees.map((_, i) =>
        i === 0
          ? [currency, q.totalLabel, "Awaiting Bank Transfer"]
          : [currency, "", "Awaiting Bank Transfer (lead pays)"],
      );
      const tab = quoteTab(cohort.sheetTab);
      await updateRange(token, `${tab}!O${t.rows.firstRow}:Q${t.rows.firstRow + values.length - 1}`, values);
    } catch (err) {
      console.error("Error updating Origins payment in Google Sheet:", err, { reference: t.ref });
    }
  }

  const attendeeEmail = originsRegistrationEmail({
    firstName: t.lead.firstName,
    lastName: t.lead.lastName,
    attendanceTypeLabel: q.groupSize >= 2 ? `${q.groupSize} attendees` : q.attendees[0].attendanceLabel,
    attendees: q.attendees.map((a) => ({ name: a.name, email: a.email, attendanceLabel: a.attendanceLabel })),
    basketLines: q.basketLines,
    totalLabel: q.totalLabel,
    currency,
    reference: t.ref,
    dateLabel: cohort.dateRangeLabel,
    bankDetails,
  });

  // Sent after the response, so a slow or failed send never blocks the page.
  ctx.waitUntil(
    sendNotificationEmail(env, {
      subject: attendeeEmail.subject,
      html: attendeeEmail.html,
      to: t.lead.email,
      replyTo: env.INFO_EMAIL,
    }).catch((err) => console.error("Error sending Origins payment email:", err, { reference: t.ref })),
  );

  return {
    success: true,
    reference: t.ref,
    currency,
    dateLabel: cohort.dateRangeLabel,
    leadEmail: t.lead.email,
    attendees: q.attendees.map((a) => ({
      name: a.name,
      isLead: a.isLead,
      attendanceLabel: a.attendanceLabel,
      amountLabel: a.amountLabel,
    })),
    subtotalLabel: q.subtotalLabel,
    discountLabel: q.discountLabel,
    discountAmountLabel: q.discountAmountLabel,
    totalAmount: q.totalAmount,
    totalLabel: q.totalLabel,
    bankDetails,
  };
}

// ---------- handler ----------------------------------------------------------

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    // Echo the caller's Origin when it is the allowed site over https or http.
    // Visitors who open the site over plain http send an http:// Origin, and a
    // mismatched Access-Control-Allow-Origin makes the browser drop the POST.
    const allowed = env.ALLOWED_ORIGIN ?? "*";
    const reqOrigin = request.headers.get("origin") ?? "";
    const origin =
      allowed === "*" || reqOrigin === allowed || reqOrigin === allowed.replace(/^https:/, "http:")
        ? reqOrigin || allowed
        : allowed;

    // Only the two form endpoints are handled here; everything else is static.
    if (url.pathname !== "/submit" && url.pathname !== "/payment") {
      return env.ASSETS.fetch(request);
    }
    if (request.method === "OPTIONS") return json({}, 204, origin);
    if (request.method !== "POST") {
      return json({ success: false, message: "Method not allowed." }, 405, origin);
    }

    let body: any;
    try {
      body = await request.json();
    } catch {
      return json({ success: false, message: "Invalid payload." }, 400, origin);
    }

    // Step 2: payment details for a saved registration.
    if (url.pathname === "/payment") {
      const currency = body?.currency;
      if (currency !== "USD" && currency !== "NGN") {
        return json({ success: false, message: "Please choose naira or dollars." }, 400, origin);
      }
      const t = await verifyToken(body?.token, tokenSecret(env));
      if (!t) {
        return json(
          {
            success: false,
            message: "We couldn't find your registration. Please register again, or email info@sonderplace.com.",
          },
          400,
          origin,
        );
      }
      return json(await issuePayment(t, currency, env, ctx), 200, origin);
    }

    // Step 1: the registration form.
    const parsed = parseForm(body);
    if (!parsed.ok) return json({ success: false, message: parsed.message }, 400, origin);
    const r = parsed.data;

    const saved = await register(r, env, ctx, origin);
    if ("error" in saved) return saved.error!;
    const payload = saved.payload;

    // The old one-step form sends its currency with the details: do both steps.
    if (r.currency) {
      return json(await issuePayment(payload, r.currency, env, ctx, r.legacyBundle), 200, origin);
    }

    let token: string;
    try {
      token = await signToken(payload, tokenSecret(env));
    } catch (err) {
      console.error("Error signing Origins registration token:", err, { reference: payload.ref });
      return json(
        { success: false, message: "Something went wrong on our side. Please email info@sonderplace.com." },
        500,
        origin,
      );
    }

    return json(
      {
        success: true,
        step: "payment",
        reference: payload.ref,
        token,
        leadEmail: r.email,
        dateLabel: ORIGINS_COHORTS[r.cohortId].dateRangeLabel,
        attendees: payload.attendees.map((a, i) => ({
          name: a.name,
          isLead: i === 0,
          attendanceLabel: ORIGINS_ATTENDANCE_LABELS[a.attendanceType],
        })),
      },
      200,
      origin,
    );
  },
};
