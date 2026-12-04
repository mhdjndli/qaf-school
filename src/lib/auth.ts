import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import crypto from "crypto";

const COOKIE_NAME = "qaf_admin";
const TOKEN_PURPOSE = "qaf-admin-v1";

/**
 * The admin password comes from ADMIN_PASSWORD. This repo is public, so in
 * production there is no fallback: without the variable nobody can sign in.
 */
function adminPassword(): string | null {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  return process.env.NODE_ENV === "production" ? null : "qafadmin";
}

function deriveToken(password: string): string {
  return crypto
    .createHmac("sha256", password)
    .update(TOKEN_PURPOSE)
    .digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  const password = adminPassword();
  if (!token || !password) return false;
  return safeEqual(token, deriveToken(password));
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function signIn(password: string): Promise<boolean> {
  const expected = adminPassword();
  if (!expected || !safeEqual(password, expected)) return false;
  const store = await cookies();
  store.set(COOKIE_NAME, deriveToken(password), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return true;
}

export async function signOut(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
