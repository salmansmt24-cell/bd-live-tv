import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "bdtv_admin_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function signature(timestamp: string) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not configured");
  return createHmac("sha256", secret).update(timestamp).digest("hex");
}

export function createAdminSession() {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  return { value: timestamp + "." + signature(timestamp), maxAge: MAX_AGE_SECONDS };
}

export async function isAdminAuthenticated() {
  try {
    const value = (await cookies()).get(COOKIE_NAME)?.value;
    if (!value) return false;
    const [timestamp, supplied] = value.split(".");
    if (!timestamp || !supplied || !/^\d+$/.test(timestamp)) return false;
    const age = Math.floor(Date.now() / 1000) - Number(timestamp);
    if (age < 0 || age > MAX_AGE_SECONDS) return false;
    const expected = signature(timestamp);
    const a = Buffer.from(supplied, "hex");
    const b = Buffer.from(expected, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export const adminCookieName = COOKIE_NAME;
