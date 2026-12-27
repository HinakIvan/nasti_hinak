import { createHmac, timingSafeEqual, scryptSync } from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE = "frameup_admin_session";
const SESSION_SECONDS = 60 * 60 * 12;

function secret() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error("ADMIN_PASSWORD is not configured.");
  // Derive the session-signing key from the single configured admin password.
  return scryptSync(password, "nasti-hinak-frame-up-admin-session-v1", 32);
}
function signature(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}
function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
export function verifyAdminPassword(candidate: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) throw new Error("ADMIN_PASSWORD is not configured.");
  return safeEqual(candidate, expected);
}
export function createAdminSession() {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = `admin:${expires}`;
  return { value: `${payload}.${signature(payload)}`, expires };
}
export function verifyAdminSessionValue(value?: string) {
  if (!value) return false;
  const split = value.lastIndexOf(".");
  if (split < 1) return false;
  const payload = value.slice(0, split);
  const supplied = value.slice(split + 1);
  const [subject, expiryText] = payload.split(":");
  const expiry = Number(expiryText);
  if (subject !== "admin" || !Number.isInteger(expiry) || expiry <= Math.floor(Date.now() / 1000)) return false;
  try { return safeEqual(supplied, signature(payload)); } catch { return false; }
}
export async function isAdminAuthenticated() {
  const store = await cookies();
  return verifyAdminSessionValue(store.get(ADMIN_COOKIE)?.value);
}
export function isAdminRequest(request: NextRequest) {
  return verifyAdminSessionValue(request.cookies.get(ADMIN_COOKIE)?.value);
}
export const adminSessionOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: SESSION_SECONDS,
};
