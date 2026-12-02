/**
 * Signed registration tokens.
 *
 * Step 1 (/submit) saves the registration and returns a token describing it.
 * Step 2 (/payment) receives the token back with the chosen currency. The
 * signature means the attendee list and attendance types (and so the price)
 * can't be changed between the steps, without needing a database read.
 */

import type { OriginsAttendanceType, OriginsCohortId } from "./origins";

export interface RegistrationToken {
  /** Payment reference shared by the group. */
  ref: string;
  cohortId: OriginsCohortId;
  lead: { firstName: string; lastName: string; email: string };
  /** Everyone in the group, main attendee first. */
  attendees: { name: string; email: string; attendanceType: OriginsAttendanceType }[];
  /** Sheet rows written in step 1, so step 2 can fill in currency and total. */
  rows: { firstRow: number; lastRow: number } | null;
  /** Issued at, in seconds. */
  iat: number;
}

/** Tokens stay valid until well after the workshop's payment deadlines. */
const MAX_AGE_SECONDS = 120 * 24 * 60 * 60;

const enc = new TextEncoder();

const b64url = (bytes: Uint8Array) => {
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const fromB64url = (s: string) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

async function hmacKey(secret: string) {
  if (!secret) throw new Error("Token secret is missing.");
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

export async function signToken(payload: RegistrationToken, secret: string): Promise<string> {
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(body));
  return `${body}.${b64url(new Uint8Array(sig))}`;
}

/** Returns the payload if the signature is valid and the token isn't expired. */
export async function verifyToken(token: unknown, secret: string): Promise<RegistrationToken | null> {
  if (typeof token !== "string" || token.length > 8000) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await hmacKey(secret), fromB64url(sig), enc.encode(body));
    if (!ok) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromB64url(body))) as RegistrationToken;
    if (!payload?.ref || !Array.isArray(payload.attendees) || !payload.attendees.length) return null;
    if (Math.floor(Date.now() / 1000) - payload.iat > MAX_AGE_SECONDS) return null;
    return payload;
  } catch {
    return null;
  }
}
