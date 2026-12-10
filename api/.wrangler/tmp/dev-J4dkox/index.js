var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/static-data.ts
var ALDER_GTBANK_NAIRA_ACCOUNT = {
  accountName: "Morenike Alder",
  accountNumber: "0013633542",
  bankName: "Guaranty Trust Bank PLC",
  currency: "NGN"
};
var ALDER_USD_ACCOUNT = {
  accountName: "Morenike Ajibike Alder",
  accountNumber: "488059570161",
  bankName: " Bank of America",
  routingNumber: "111000025",
  swiftCode: "BOFAUS3N",
  businessAddress: "110 W Randol Mill Rd, Ste 240, Arlington, Texas 76011",
  bankAddress: "Bank of America N.A. 222 Broadway, New York, NY 10038",
  currency: "USD",
  accountType: "Domiciliary Account"
};
var ALDER_ZELLE_EMAIL = "aldermorenike@gmail.com";

// src/email-templates.ts
var BRAND_RED = "#C8161D";
var BRAND_RED_INK = "#A31117";
var BRAND_RED_TINT = "#FBEDEC";
var BRAND_RED_BORDER = "#F3B7B5";
var BRAND_MUTED = "#5E5A56";
var ORIGINS_LOGO_URL = "https://sonderplace.com/images/origins-logo.jpeg";
var DONATION_FONT_BASE_URL = "https://sonderplace.com/fonts";
var DONATION_FONT_STACK = "'Poppins',Helvetica,Arial,sans-serif";
var DONATION_SUPPORT_EMAIL = "info@sonderplace.com";
var OPERATIONS_EMAIL = "operations@sonderplace.com";
var donationFontFaceStyle = `
  <style>
    @font-face {
      font-family: 'Poppins';
      font-weight: 400;
      font-style: normal;
      font-display: swap;
      src: url(${DONATION_FONT_BASE_URL}/poppins-400.woff2) format('woff2');
    }
    @font-face {
      font-family: 'Poppins';
      font-weight: 600;
      font-style: normal;
      font-display: swap;
      src: url(${DONATION_FONT_BASE_URL}/poppins-600.woff2) format('woff2');
    }
    @font-face {
      font-family: 'Poppins';
      font-weight: 700;
      font-style: normal;
      font-display: swap;
      src: url(${DONATION_FONT_BASE_URL}/poppins-700.woff2) format('woff2');
    }
  </style>`;
var row = /* @__PURE__ */ __name((label, value) => `
  <tr>
    <td style="padding:8px 16px;color:#6b7280;font-size:13px;width:40%;">${label}</td>
    <td style="padding:8px 16px;color:#111827;font-size:13px;">${value}</td>
  </tr>`, "row");
var escHtml = /* @__PURE__ */ __name((s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), "escHtml");
function renderAttendeesTable(attendees, title) {
  if (attendees.length < 2) return "";
  const rows = attendees.map(
    (a, i) => `
          <tr>
            <td style="padding:10px 16px;border-bottom:1px solid #e5e7eb;color:#111827;">${escHtml(a.name)}${i === 0 ? ` <span style="color:#9ca3af;">(main contact)</span>` : ""}<br /><span style="color:#6b7280;font-size:12px;">${escHtml(a.email)}</span></td>
            <td style="padding:10px 16px;border-bottom:1px solid #e5e7eb;text-align:right;color:#4b5563;">${escHtml(a.attendanceLabel)}</td>
          </tr>`
  ).join("");
  return `
        <p style="font-family:${DONATION_FONT_STACK};font-size:13px;font-weight:700;color:#111827;margin:0 0 8px;">${title}</p>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:6px;font-family:${DONATION_FONT_STACK};font-size:13.5px;margin-bottom:16px;">
          ${rows}
        </table>`;
}
__name(renderAttendeesTable, "renderAttendeesTable");
var SHARE_URL = "https://origins.sonderplace.com/";
var SHARE_TEXT = "I just registered for Origins, Leke Alder's one-day business creativity workshop on March 20, 2027 (Lagos and online). Join me:";
function renderShareSection() {
  const link = /* @__PURE__ */ __name((medium) => `${SHARE_URL}?utm_source=${medium}&utm_medium=referral&utm_campaign=attendee_share`, "link");
  const wa = `https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT} ${link("whatsapp")}`)}`;
  const li = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link("linkedin"))}`;
  const x = `https://twitter.com/intent/tweet?text=${encodeURIComponent(SHARE_TEXT)}&url=${encodeURIComponent(link("x"))}`;
  const fb = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link("facebook"))}`;
  const btn = /* @__PURE__ */ __name((href, label) => `<a href="${href}" style="display:inline-block;margin:4px;padding:8px 14px;border:1px solid #e5e7eb;border-radius:100px;font-family:${DONATION_FONT_STACK};font-size:12.5px;font-weight:600;color:#111827;text-decoration:none;">${label}</a>`, "btn");
  return `
        <div style="margin:8px 0 16px;padding:18px 16px;background:#f9fafb;border-radius:6px;text-align:center;">
          <p style="margin:0 0 4px;font-family:${DONATION_FONT_STACK};font-size:13px;font-weight:700;color:#111827;">Know someone who should be in the room?</p>
          <p style="margin:0 0 10px;font-family:${DONATION_FONT_STACK};font-size:12.5px;color:${BRAND_MUTED};">Share Origins with a co-founder, colleague or friend.</p>
          ${btn(wa, "WhatsApp")}${btn(li, "LinkedIn")}${btn(x, "X")}${btn(fb, "Facebook")}
        </div>`;
}
__name(renderShareSection, "renderShareSection");
function renderBankDetailsSection(bankDetails) {
  if (!bankDetails || bankDetails.accounts.length === 0) return "";
  const accountRow = /* @__PURE__ */ __name((label, value) => value ? `<tr><td style="padding:4px 0;color:#4b5563;">${label}</td><td style="padding:4px 0;text-align:right;">${value}</td></tr>` : "", "accountRow");
  const accountsHtml = bankDetails.accounts.map(
    (account) => `
        <div style="margin:0 0 16px;padding:16px;border:1px solid #e5e7eb;border-radius:6px;">
          <p style="margin:0 0 10px;font-family:${DONATION_FONT_STACK};font-size:13px;font-weight:700;color:#111827;">${account.label}</p>
          <table style="width:100%;border-collapse:collapse;font-family:${DONATION_FONT_STACK};font-size:13px;">
            ${accountRow("Account Name", account.accountName)}
            ${accountRow("Account Number", account.accountNumber)}
            ${accountRow("Bank", account.bankName)}
            ${accountRow("Routing Number", account.routingNumber)}
            ${accountRow("SWIFT Code", account.swiftCode)}
            ${accountRow("Email", account.email)}
            ${accountRow("Currency", account.currency)}
          </table>
        </div>`
  ).join("");
  return `
          <p style="margin:0 0 10px;font-family:${DONATION_FONT_STACK};font-size:13px;font-weight:700;color:#111827;">Bank Details</p>
        ${accountsHtml}
        <div style="margin:0 0 16px;padding:14px 16px;background:${BRAND_RED_TINT};border:1px solid ${BRAND_RED_BORDER};border-radius:6px;">
          <p style="margin:0 0 4px;font-family:${DONATION_FONT_STACK};font-size:12.5px;font-weight:700;color:${BRAND_RED_INK};">Payment reference</p>
          <p style="margin:0 0 8px;font-family:${DONATION_FONT_STACK};font-size:12.5px;color:${BRAND_MUTED};">Include this as your payment reference or narration:</p>
          <p style="margin:0;padding:8px 10px;background:#ffffff;border-radius:4px;font-family:'SFMono-Regular',Menlo,Consolas,monospace;font-size:13px;font-weight:700;color:${BRAND_RED_INK};">${bankDetails.paymentReference}</p>
          <p style="margin:8px 0 8px;font-family:${DONATION_FONT_STACK};font-size:12.5px;color:${BRAND_MUTED};">Please send proof of payment to <a href="mailto:${OPERATIONS_EMAIL}" style="color:${BRAND_RED_INK};text-decoration:underline;">${OPERATIONS_EMAIL}</a>.</p>
        </div>
        `;
}
__name(renderBankDetailsSection, "renderBankDetailsSection");
function adminEmail(data) {
  const {
    attendees = [],
    basketLines,
    firstName,
    lastName,
    attendanceTypeLabel,
    totalLabel,
    currency,
    reference
  } = data;
  return {
    subject: `New Origins registration \u2014 ${firstName} ${lastName}`,
    html: `
  ${donationFontFaceStyle}
  <div style="margin:0;padding:32px 16px;background:#f9fafb;font-family:${DONATION_FONT_STACK};">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;">
      <div style="padding:30px 40px 24px;border-bottom:1px solid #e5e7eb;text-align:center;">
        <img src="${ORIGINS_LOGO_URL}" alt="Origins: Business Creativity Workshop" width="180" height="66" style="height:66px;width:180px;display:inline-block;border:0;" />
        <p style="margin:10px 0 0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#9ca3af;font-family:${DONATION_FONT_STACK};font-weight:600;">
          Origins: Business Creativity Workshop by Leke Alder
        </p>
      </div>

      <div style="padding:32px 40px 30px;">
        <h1 style="text-align:center;font-family:${DONATION_FONT_STACK};font-weight:700;font-size:22px;line-height:1.35;margin:0 0 5px;color:#111827;">
          New registration: ${escHtml(firstName)} ${escHtml(lastName)}
        </h1>

        <div style="text-align:center;padding:22px 0 26px;">
          <p style="font-family:${DONATION_FONT_STACK};font-size:40px;font-weight:700;color:#111827;margin:0;">
            ${totalLabel}
          </p>
          <p style="font-family:${DONATION_FONT_STACK};font-size:12.5px;color:#9ca3af;margin-top:4px;">
            ${currency} &middot; ${attendanceTypeLabel}
          </p>
        </div>

        <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:6px;font-family:${DONATION_FONT_STACK};font-size:13.5px;margin-bottom:16px;">
          <tr>
            <td style="padding:11px 16px;border-bottom:1px solid #e5e7eb;color:#4b5563;font-weight:600;">Name</td>
            <td style="padding:11px 16px;border-bottom:1px solid #e5e7eb;text-align:right;">${escHtml(firstName)} ${escHtml(lastName)}</td>
          </tr>
          <tr>
            <td style="padding:11px 16px;color:#4b5563;font-weight:600;">Reference No.</td>
            <td style="padding:11px 16px;text-align:right;font-family:'SFMono-Regular',Menlo,Consolas,monospace;">${reference}</td>
          </tr>
          <tr>
            <td style="padding:11px 16px;color:#4b5563;font-weight:600;">Attendance</td>
            <td style="padding:11px 16px;text-align:right;">${attendanceTypeLabel}</td>
          </tr>
          ${basketLines.map(
      (line) => `
          <tr>
            <td style="padding:11px 16px;border-top:1px solid #e5e7eb;color:#4b5563;">${escHtml(line.label)}</td>
            <td style="padding:11px 16px;border-top:1px solid #e5e7eb;text-align:right;">${line.amountLabel}</td>
          </tr>`
    ).join("")}
        </table>
        ${renderAttendeesTable(attendees, "Attendees")}
      </div>
    </div>
  </div>
  `
  };
}
__name(adminEmail, "adminEmail");
function originsRegistrationEmail(data) {
  const {
    firstName,
    lastName,
    attendanceTypeLabel,
    basketLines,
    totalLabel,
    currency,
    reference,
    dateLabel,
    bankDetails,
    details = [],
    attendees = []
  } = data;
  const esc = /* @__PURE__ */ __name((s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), "esc");
  const detailsHtml = details.length ? `<p style="font-family:${DONATION_FONT_STACK};font-size:13px;font-weight:700;color:#111827;margin:0 0 8px;">Your details</p>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:4px;font-family:${DONATION_FONT_STACK};margin-bottom:16px;">
          ${details.map((d) => row(esc(d.label), esc(d.value))).join("")}
        </table>` : "";
  const basketRowsHtml = basketLines.map(
    (line) => `
          <tr>
            <td style="padding:11px 16px;border-bottom:1px solid #e5e7eb;color:#4b5563;">${esc(line.label)}</td>
            <td style="padding:11px 16px;border-bottom:1px solid #e5e7eb;text-align:right;">${line.amountLabel}</td>
          </tr>`
  ).join("");
  return {
    subject: `Complete your Origins registration \u2014 payment instructions inside`,
    html: `
  ${donationFontFaceStyle}
  <div style="margin:0;padding:32px 16px;background:#f9fafb;font-family:${DONATION_FONT_STACK};">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;">
      <div style="padding:30px 40px 24px;border-bottom:1px solid #e5e7eb;text-align:center;">
        <img src="${ORIGINS_LOGO_URL}" alt="Origins: Business Creativity Workshop" width="180" height="66" style="height:66px;width:180px;display:inline-block;border:0;" />
        <p style="margin:10px 0 0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#9ca3af;font-family:${DONATION_FONT_STACK};font-weight:600;">
          Origins: Business Creativity Workshop by Leke Alder \u2014 Registration
        </p>
      </div>

      <div style="padding:32px 40px 8px;">
        <span style="display:inline-block;background:#f3f4f6;color:#374151;font-family:${DONATION_FONT_STACK};font-size:12px;font-weight:700;letter-spacing:0.03em;text-transform:uppercase;padding:5px 10px;border-radius:100px;margin-bottom:20px;">
          Registration received
        </span>

        <h1 style="font-family:${DONATION_FONT_STACK};font-weight:700;font-size:22px;line-height:1.35;margin:0 0 14px;color:#111827;">
          We've received your registration, ${esc(firstName)}.
        </h1>
        <p style="font-family:${DONATION_FONT_STACK};font-size:14.5px;line-height:1.65;color:#4b5563;margin:0 0 16px;">
          ${dateLabel} &middot; hosted by Leke Alder. To secure your spot, complete your transfer using the bank details below.
        </p>

        <div style="text-align:center;padding:22px 0 26px;">
          <p style="font-family:${DONATION_FONT_STACK};font-size:40px;font-weight:700;color:#111827;margin:0;">
            ${totalLabel}
          </p>
          <p style="font-family:${DONATION_FONT_STACK};font-size:12.5px;color:#9ca3af;margin-top:4px;">
            ${currency} &middot; ${attendanceTypeLabel}
          </p>
        </div>

        <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:6px;font-family:${DONATION_FONT_STACK};font-size:13.5px;margin-bottom:16px;">
          <tr>
            <td style="padding:11px 16px;border-bottom:1px solid #e5e7eb;color:#4b5563;font-weight:600;">${attendees.length > 1 ? "Main contact" : "Attendee"}</td>
            <td style="padding:11px 16px;border-bottom:1px solid #e5e7eb;text-align:right;">${esc(firstName)} ${esc(lastName)}</td>
          </tr>
          <tr>
            <td style="padding:11px 16px;color:#4b5563;font-weight:600;">Reference no.</td>
            <td style="padding:11px 16px;text-align:right;font-family:'SFMono-Regular',Menlo,Consolas,monospace;">${reference}</td>
          </tr>
          <tr>
            <td colspan="2" style="padding:11px 16px;border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb;color:#4b5563;font-weight:600;">Cost breakdown</td>
          </tr>
                  ${basketRowsHtml}
          <tr>
            <td style="padding:11px 16px;color:#111827;font-weight:700;">Total</td>
            <td style="padding:11px 16px;text-align:right;color:#111827;font-weight:700;">${totalLabel}</td>
          </tr>
        </table>

        ${renderAttendeesTable(attendees, "Who's coming")}
        ${attendees.length > 1 ? `<p style="font-family:${DONATION_FONT_STACK};font-size:12.5px;line-height:1.6;color:#6b7280;margin:-6px 0 18px;">We'll send all updates for this group to you. Please pass the details on to the people you registered.</p>` : ""}

        ${renderBankDetailsSection(bankDetails)}


        ${currency === "USD" ? `<p style="font-family:${DONATION_FONT_STACK};font-size:12.5px;line-height:1.6;color:#6b7280;margin:0 0 8px;">
          Outside Nigeria and the US? Use a money transfer or currency conversion service to send to the US ACH details above, or convert to Naira and pay via GTBank.
        </p>` : ""}

        ${renderShareSection()}
      </div>

      <div style="padding:22px 40px 30px;border-top:1px solid #e5e7eb;font-family:${DONATION_FONT_STACK};font-size:12px;line-height:1.7;color:#9ca3af;text-align:center;">
        Questions about this registration? Reply to this email or write to<br />
        <a href="mailto:${DONATION_SUPPORT_EMAIL}" style="color:${BRAND_RED};text-decoration:none;font-weight:600;">${DONATION_SUPPORT_EMAIL}</a>
      </div>
    </div>
  </div>
  `
  };
}
__name(originsRegistrationEmail, "originsRegistrationEmail");

// src/origins.ts
var ORIGINS_COHORT_IDS = ["sep-2026", "mar-2027"];
var ORIGINS_ATTENDANCE_LABELS = {
  "in-person": "In-person",
  virtual: "Online"
};
var ORIGINS_COHORTS = {
  "sep-2026": {
    sheetTab: "Origins Sep 2026",
    dateRangeLabel: "September 2026",
    registrationOpen: false,
    inPersonOpen: false
  },
  "mar-2027": {
    sheetTab: "Origins Mar 2027",
    dateRangeLabel: "March 20, 2027",
    registrationOpen: true,
    inPersonOpen: true
  }
};
var PRICES = {
  "in-person": { NGN: 6e5, USD: 450 },
  virtual: { NGN: 5e5, USD: 375 }
};
function getOriginsPrice(type, currency) {
  return PRICES[type][currency];
}
__name(getOriginsPrice, "getOriginsPrice");
var MAX_ATTENDEES = 5;
var GROUP_DISCOUNT = 0.1;
var BUNDLE_DISCOUNT = GROUP_DISCOUNT;
var GENDER_OPTIONS = ["Male", "Female", "Prefer not to say"];
var OCCUPATION_OPTIONS = ["Employed", "Self-employed", "Entrepreneur", "Student", "Other"];
var EMPLOYMENT_LEVEL_OPTIONS = [
  "Founder / Co-founder",
  "Executive / C-suite",
  "Manager",
  "Associate",
  "Other"
];
var SOURCE_OPTIONS = [
  "Instagram",
  "LinkedIn",
  "X (Twitter)",
  "Facebook",
  "WhatsApp",
  "Friend or colleague",
  "A past participant",
  "Leke Alder's website or newsletter",
  "Sonderplace",
  "Other"
];

// src/mail.ts
async function sendNotificationEmail(env, opts) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      from: env.MAIL_FROM,
      to: [opts.to],
      subject: opts.subject,
      html: opts.html,
      ...opts.replyTo ? { reply_to: opts.replyTo } : {}
    })
  });
  if (!res.ok) throw new Error(`Resend send failed: ${res.status} ${await res.text()}`);
  return res.json();
}
__name(sendNotificationEmail, "sendNotificationEmail");

// src/sheets.ts
var EVENTS_SHEET_ID = "1mM9oMa96aVwNz8wS7aEREz1_EzUJqDMxuvDoSf0poT8";
var SHEETS_BASE = `https://sheets.googleapis.com/v4/spreadsheets/${EVENTS_SHEET_ID}`;
var TOKEN_URL = "https://oauth2.googleapis.com/token";
var SCOPE = "https://www.googleapis.com/auth/spreadsheets";
var quoteTab = /* @__PURE__ */ __name((tab) => `'${tab.replace(/'/g, "''")}'`, "quoteTab");
var b64url = /* @__PURE__ */ __name((input) => {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : new Uint8Array(input);
  let bin = "";
  bytes.forEach((b) => bin += String.fromCharCode(b));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}, "b64url");
function pemToDer(pem) {
  const clean = pem.replace(/-----BEGIN PRIVATE KEY-----/g, "").replace(/-----END PRIVATE KEY-----/g, "").replace(/\s+/g, "");
  const bin = atob(clean);
  const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return buf.buffer;
}
__name(pemToDer, "pemToDer");
async function getSheetsAccessToken(clientEmail, privateKeyRaw) {
  if (!clientEmail || !privateKeyRaw) throw new Error("Google client credentials are missing.");
  const privateKey = privateKeyRaw.replace(/\\n/g, "\n");
  const now = Math.floor(Date.now() / 1e3);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(
    JSON.stringify({ iss: clientEmail, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600 })
  );
  const unsigned = `${header}.${claims}`;
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToDer(privateKey),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned));
  const assertion = `${unsigned}.${b64url(sig)}`;
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion
    })
  });
  if (!res.ok) throw new Error(`Google token exchange failed: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.access_token;
}
__name(getSheetsAccessToken, "getSheetsAccessToken");
async function sheetsFetch(token, path, init = {}) {
  const res = await fetch(`${SHEETS_BASE}${path}`, {
    ...init,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json", ...init.headers ?? {} }
  });
  if (!res.ok) throw new Error(`Sheets ${init.method ?? "GET"} ${path} failed: ${res.status} ${await res.text()}`);
  return res.json();
}
__name(sheetsFetch, "sheetsFetch");
async function ensureOriginsTabExists(token, sheetTab, columns) {
  const meta = await sheetsFetch(token, "?fields=sheets.properties.title");
  const hasTab = meta.sheets?.some((s) => s.properties?.title === sheetTab);
  if (!hasTab) {
    await sheetsFetch(token, ":batchUpdate", {
      method: "POST",
      body: JSON.stringify({ requests: [{ addSheet: { properties: { title: sheetTab } } }] })
    });
  }
  const clearRange = encodeURIComponent(`${quoteTab(sheetTab)}!A1:Z1`);
  await sheetsFetch(token, `/values/${clearRange}:clear`, { method: "POST", body: "{}" });
  const lastCol = String.fromCharCode("A".charCodeAt(0) + columns.length - 1);
  const writeRange = encodeURIComponent(`${quoteTab(sheetTab)}!A1:${lastCol}1`);
  await sheetsFetch(token, `/values/${writeRange}?valueInputOption=USER_ENTERED`, {
    method: "PUT",
    body: JSON.stringify({ values: [[...columns]] })
  });
}
__name(ensureOriginsTabExists, "ensureOriginsTabExists");
async function appendRow(token, a1Range, rows) {
  const range = encodeURIComponent(a1Range);
  const res = await sheetsFetch(
    token,
    `/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    { method: "POST", body: JSON.stringify({ values: rows }) }
  );
  const m = /!\$?[A-Z]+\$?(\d+)(?::\$?[A-Z]+\$?(\d+))?$/.exec(res.updates?.updatedRange ?? "");
  return m ? { firstRow: Number(m[1]), lastRow: Number(m[2] ?? m[1]) } : null;
}
__name(appendRow, "appendRow");
async function updateRange(token, a1Range, values) {
  const range = encodeURIComponent(a1Range);
  await sheetsFetch(token, `/values/${range}?valueInputOption=USER_ENTERED`, {
    method: "PUT",
    body: JSON.stringify({ values })
  });
}
__name(updateRange, "updateRange");

// src/token.ts
var MAX_AGE_SECONDS = 120 * 24 * 60 * 60;
var enc = new TextEncoder();
var b64url2 = /* @__PURE__ */ __name((bytes) => {
  let bin = "";
  bytes.forEach((b) => bin += String.fromCharCode(b));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}, "b64url");
var fromB64url = /* @__PURE__ */ __name((s) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}, "fromB64url");
async function hmacKey(secret) {
  if (!secret) throw new Error("Token secret is missing.");
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify"
  ]);
}
__name(hmacKey, "hmacKey");
async function signToken(payload, secret) {
  const body = b64url2(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(body));
  return `${body}.${b64url2(new Uint8Array(sig))}`;
}
__name(signToken, "signToken");
async function verifyToken(token, secret) {
  if (typeof token !== "string" || token.length > 8e3) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await hmacKey(secret), fromB64url(sig), enc.encode(body));
    if (!ok) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromB64url(body)));
    if (!payload?.ref || !Array.isArray(payload.attendees) || !payload.attendees.length) return null;
    if (Math.floor(Date.now() / 1e3) - payload.iat > MAX_AGE_SECONDS) return null;
    return payload;
  } catch {
    return null;
  }
}
__name(verifyToken, "verifyToken");

// src/index.ts
var ORIGINS_SHEET_COLUMNS = [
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
  "Lead Email"
];
var corsHeaders = /* @__PURE__ */ __name((origin) => ({
  "access-control-allow-origin": origin,
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "content-type"
}), "corsHeaders");
var json = /* @__PURE__ */ __name((body, status = 200, origin = "*") => (
  // 204 responses must not carry a body, or the Response constructor throws.
  status === 204 ? new Response(null, { status, headers: corsHeaders(origin) }) : new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...corsHeaders(origin) }
  })
), "json");
var str = /* @__PURE__ */ __name((v, max = 200) => typeof v === "string" ? v.trim().slice(0, max) : "", "str");
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var isAttendance = /* @__PURE__ */ __name((v) => v === "in-person" || v === "virtual", "isAttendance");
function parseForm(body) {
  const issues = [];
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
  if (!GENDER_OPTIONS.includes(gender)) issues.push("Gender is required");
  if (!OCCUPATION_OPTIONS.includes(occupation)) issues.push("Occupation is required");
  if (occupation === "Employed" && !EMPLOYMENT_LEVEL_OPTIONS.includes(employmentLevel)) {
    issues.push("Employment level is required");
  }
  if (!city) issues.push("City is required");
  if (!country) issues.push("Country is required");
  if (!SOURCE_OPTIONS.includes(source)) issues.push("How did you hear about us is required");
  const attendanceType = body?.attendanceType;
  if (!isAttendance(attendanceType)) issues.push("Invalid attendance type");
  const currency = body?.currency ?? null;
  if (currency !== null && currency !== "USD" && currency !== "NGN") issues.push("Invalid currency");
  const cohortRaw = body?.cohortId;
  if (!ORIGINS_COHORT_IDS.includes(cohortRaw)) issues.push("Invalid cohort");
  const rawGuests = Array.isArray(body?.guests) ? body.guests : [];
  if (rawGuests.length > MAX_ATTENDEES - 1) {
    issues.push(`You can register up to ${MAX_ATTENDEES} people at once. For larger groups, email info@sonderplace.com`);
  }
  const guests = [];
  rawGuests.slice(0, MAX_ATTENDEES - 1).forEach((g, i) => {
    const n = i + 2;
    const guest = {
      firstName: str(g?.firstName),
      lastName: str(g?.lastName),
      email: str(g?.email),
      attendanceType: g?.attendanceType
    };
    if (!guest.firstName) issues.push(`Attendee ${n}: first name is required`);
    if (!guest.lastName) issues.push(`Attendee ${n}: last name is required`);
    if (!EMAIL_RE.test(guest.email)) issues.push(`Attendee ${n}: a valid email is required`);
    if (!isAttendance(guest.attendanceType)) issues.push(`Attendee ${n}: invalid attendance type`);
    guests.push(guest);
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
      guests
    }
  };
}
__name(parseForm, "parseForm");
var formatUSD = /* @__PURE__ */ __name((v) => `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, "formatUSD");
var formatNGN = /* @__PURE__ */ __name((v) => `\u20A6${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, "formatNGN");
var toBankAccount = /* @__PURE__ */ __name((label, account) => ({
  label,
  accountName: account.accountName,
  accountNumber: account.accountNumber,
  bankName: account.bankName.trim(),
  routingNumber: "routingNumber" in account ? account.routingNumber : void 0,
  currency: account.currency
}), "toBankAccount");
function buildBankDetails(currency, paymentReference) {
  if (currency === "NGN") {
    return {
      paymentReference,
      accounts: [toBankAccount("GTBank (Naira)", ALDER_GTBANK_NAIRA_ACCOUNT)]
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
        currency: "USD"
      }
    ]
  };
}
__name(buildBankDetails, "buildBankDetails");
function quote(token, currency, legacyBundle = false) {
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
      amountLabel: formatAmount(amount)
    };
  });
  const subtotal = attendees.reduce((sum, a) => sum + a.amount, 0);
  const discountRate = groupSize >= 2 ? GROUP_DISCOUNT : legacyBundle ? BUNDLE_DISCOUNT : 0;
  const discount = Math.round(subtotal * discountRate);
  const totalAmount = subtotal - discount;
  const discountLabel = discount ? groupSize >= 2 ? `Group discount (${discountRate * 100}% for ${groupSize} people)` : `2-in-1 Bundle discount (${discountRate * 100}%)` : "";
  return {
    attendees,
    groupSize,
    subtotalLabel: formatAmount(subtotal),
    discountLabel,
    discountAmountLabel: discount ? `\u2212${formatAmount(discount)}` : "",
    totalAmount,
    totalLabel: formatAmount(totalAmount),
    basketLines: [
      ...attendees.map((a) => ({ label: `${a.name} \u2013 ${a.attendanceLabel}`, amountLabel: a.amountLabel })),
      ...discount ? [{ label: discountLabel, amountLabel: `\u2212${formatAmount(discount)}` }] : []
    ]
  };
}
__name(quote, "quote");
var tokenSecret = /* @__PURE__ */ __name((env) => env.REGISTRATION_TOKEN_SECRET || env.GOOGLE_PRIVATE_KEY || "", "tokenSecret");
var ticketLabelFor = /* @__PURE__ */ __name((groupSize, legacyBundle) => groupSize >= 2 ? `Group of ${groupSize}` : legacyBundle ? "2-in-1 Bundle" : "Individual", "ticketLabelFor");
async function register(r, env, ctx, origin) {
  const cohort = ORIGINS_COHORTS[r.cohortId];
  if (!cohort.registrationOpen) {
    return { error: json({ success: false, message: "Registration for Origins is closed." }, 403, origin) };
  }
  const everyone = [
    { firstName: r.firstName, lastName: r.lastName, email: r.email, attendanceType: r.attendanceType },
    ...r.guests
  ];
  if (!cohort.inPersonOpen && everyone.some((a) => a.attendanceType === "in-person")) {
    return { error: json({ success: false, message: "In-person registration is closed." }, 403, origin) };
  }
  const reference = `ORIGINS-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const submittedAt = (/* @__PURE__ */ new Date()).toISOString();
  const leadName = `${r.firstName} ${r.lastName}`;
  const groupSize = everyone.length;
  const ticketLabel = ticketLabelFor(groupSize, r.legacyBundle);
  const attendees = everyone.map((a) => ({
    name: `${a.firstName} ${a.lastName}`,
    email: a.email,
    attendanceType: a.attendanceType
  }));
  let rows = null;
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
      r.email
    ];
    const guestRows = attendees.slice(1).map((a) => [
      "",
      a.name,
      a.email,
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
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
      r.email
    ]);
    rows = await appendRow(token, `${quoteTab(cohort.sheetTab)}!A:${lastCol}`, [leadRow, ...guestRows]);
  } catch (err) {
    console.error("Error saving Origins registration to Google Sheet:", err, { reference });
  }
  const notifyAdmin = adminEmail({
    firstName: r.firstName,
    lastName: r.lastName,
    attendanceTypeLabel: groupSize >= 2 ? `Group of ${groupSize}` : ORIGINS_ATTENDANCE_LABELS[r.attendanceType],
    attendees: attendees.map((a) => ({
      name: a.name,
      email: a.email,
      attendanceLabel: ORIGINS_ATTENDANCE_LABELS[a.attendanceType]
    })),
    basketLines: [],
    totalLabel: "Pending",
    currency: "Payment step not completed yet",
    reference
  });
  ctx.waitUntil(
    sendNotificationEmail(env, {
      subject: `New Origins registration \u2014 ${leadName}${groupSize >= 2 ? ` + ${groupSize - 1}` : ""}`,
      html: notifyAdmin.html,
      to: env.INFO_EMAIL
    }).catch((err) => console.error("Error sending Origins admin email:", err, { reference }))
  );
  const payload = {
    ref: reference,
    cohortId: r.cohortId,
    lead: { firstName: r.firstName, lastName: r.lastName, email: r.email },
    attendees,
    rows,
    iat: Math.floor(Date.now() / 1e3)
  };
  return { payload };
}
__name(register, "register");
async function issuePayment(t, currency, env, ctx, legacyBundle = false) {
  const cohort = ORIGINS_COHORTS[t.cohortId];
  const q = quote(t, currency, legacyBundle);
  const bankDetails = buildBankDetails(currency, t.ref);
  if (t.rows) {
    try {
      const token = await getSheetsAccessToken(env.GOOGLE_CLIENT_EMAIL, env.GOOGLE_PRIVATE_KEY);
      const values = t.attendees.map(
        (_, i) => i === 0 ? [currency, q.totalLabel, "Awaiting Bank Transfer"] : [currency, "", "Awaiting Bank Transfer (lead pays)"]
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
    bankDetails
  });
  ctx.waitUntil(
    sendNotificationEmail(env, {
      subject: attendeeEmail.subject,
      html: attendeeEmail.html,
      to: t.lead.email,
      replyTo: env.INFO_EMAIL
    }).catch((err) => console.error("Error sending Origins payment email:", err, { reference: t.ref }))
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
      amountLabel: a.amountLabel
    })),
    subtotalLabel: q.subtotalLabel,
    discountLabel: q.discountLabel,
    discountAmountLabel: q.discountAmountLabel,
    totalAmount: q.totalAmount,
    totalLabel: q.totalLabel,
    bankDetails
  };
}
__name(issuePayment, "issuePayment");
var src_default = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = env.ALLOWED_ORIGIN ?? "*";
    if (url.pathname !== "/submit" && url.pathname !== "/payment") {
      return env.ASSETS.fetch(request);
    }
    if (request.method === "OPTIONS") return json({}, 204, origin);
    if (request.method !== "POST") {
      return json({ success: false, message: "Method not allowed." }, 405, origin);
    }
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ success: false, message: "Invalid payload." }, 400, origin);
    }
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
            message: "We couldn't find your registration. Please register again, or email info@sonderplace.com."
          },
          400,
          origin
        );
      }
      return json(await issuePayment(t, currency, env, ctx), 200, origin);
    }
    const parsed = parseForm(body);
    if (!parsed.ok) return json({ success: false, message: parsed.message }, 400, origin);
    const r = parsed.data;
    const saved = await register(r, env, ctx, origin);
    if ("error" in saved) return saved.error;
    const payload = saved.payload;
    if (r.currency) {
      return json(await issuePayment(payload, r.currency, env, ctx, r.legacyBundle), 200, origin);
    }
    let token;
    try {
      token = await signToken(payload, tokenSecret(env));
    } catch (err) {
      console.error("Error signing Origins registration token:", err, { reference: payload.ref });
      return json(
        { success: false, message: "Something went wrong on our side. Please email info@sonderplace.com." },
        500,
        origin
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
          attendanceLabel: ORIGINS_ATTENDANCE_LABELS[a.attendanceType]
        }))
      },
      200,
      origin
    );
  }
};

// ../web/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../web/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    return Response.json(error, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-rfjshS/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = src_default;

// ../web/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-rfjshS/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=index.js.map
