import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import * as jose from "jose";
import { ADMIN_PASSWORD_MIN_LENGTH, ADMIN_TOKEN_HEADER } from "../shared/const";
import { getSetting, setSetting } from "./db";

/**
 * Password protection for the unlinked Admin Panel.
 *
 * The owner creates one admin password (from the Admin Panel URL itself, the
 * first time it is opened). The password is never stored in plain text — only
 * an scrypt hash in the platform_settings table. A successful login issues a
 * short-lived signed JWT (7 days) that the browser sends as the
 * X-CM-Admin-Token header; every admin tRPC procedure verifies it.
 *
 * Manus OAuth is deliberately NOT used here: the OAuth values are unset in
 * production, so the OAuth-based AdminAccessGate cannot work off Manus.
 */

export const ADMIN_PASSWORD_SETTING_KEY = "admin_password_hash";

function getAdminSecret(): string {
  // Read at call time (not import time) so tests can set JWT_SECRET.
  return process.env.JWT_SECRET ?? "";
}

// --- Password hashing (scrypt, no extra dependency) ---

export function hashAdminPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  return `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`;
}

export function verifyAdminPassword(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  try {
    const salt = Buffer.from(parts[1], "hex");
    const expected = Buffer.from(parts[2], "hex");
    const actual = scryptSync(password, salt, 64);
    if (actual.length !== expected.length) return false;
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

// --- Storage ---

export async function getAdminPasswordHash(): Promise<string> {
  return getSetting(ADMIN_PASSWORD_SETTING_KEY, "");
}

export async function setAdminPasswordHash(hash: string): Promise<void> {
  await setSetting(
    ADMIN_PASSWORD_SETTING_KEY,
    hash,
    "Admin panel password (scrypt hash — the plain password is never stored)",
  );
}

export async function isAdminPasswordSet(): Promise<boolean> {
  const hash = await getAdminPasswordHash();
  return hash.length > 0;
}

// --- Session token (JWT, 7 days) ---
// Fail closed: with no JWT_SECRET configured, no token can be issued or
// accepted, so the Admin Panel simply cannot be signed into.

export async function issueAdminToken(): Promise<string> {
  const secret = getAdminSecret();
  if (!secret) throw new Error("Admin sign-in is not configured (JWT_SECRET is missing).");
  return new jose.SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(new TextEncoder().encode(secret));
}

export async function verifyAdminToken(token: string): Promise<boolean> {
  const secret = getAdminSecret();
  if (!secret || !token) return false;
  try {
    const { payload } = await jose.jwtVerify(token, new TextEncoder().encode(secret));
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export function getAdminTokenFromHeaders(
  headers: Record<string, string | string[] | undefined>,
): string | null {
  const raw = headers[ADMIN_TOKEN_HEADER];
  if (typeof raw === "string" && raw.trim().length > 0) return raw.trim();
  if (Array.isArray(raw) && raw.length > 0 && raw[0].trim().length > 0) return raw[0].trim();
  return null;
}
