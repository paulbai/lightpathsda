// lib/admin-session.ts — signed, short-lived admin browser sessions.
//
// This module is Web Crypto-only so it can run in both the Next.js route
// handler and the Edge proxy. The raw ADMIN_SECRET_TOKEN never enters a URL,
// client storage, or a browser-visible request header after login.

export const ADMIN_SESSION_COOKIE = "lp_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 8 * 60 * 60;

const encoder = new TextEncoder();

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function signature(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return base64Url(new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(payload))));
}

function constantTimeEqual(left: string, right: string): boolean {
  const a = encoder.encode(left);
  const b = encoder.encode(right);
  let difference = a.length ^ b.length;
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    difference |= (a[index] ?? 0) ^ (b[index] ?? 0);
  }
  return difference === 0;
}

export async function createAdminSession(
  secret: string,
  issuedAt = Math.floor(Date.now() / 1000),
): Promise<string> {
  const payload = String(issuedAt);
  return `${payload}.${await signature(payload, secret)}`;
}

export async function verifyAdminSession(
  session: string | undefined,
  secret: string | undefined,
  now = Math.floor(Date.now() / 1000),
): Promise<boolean> {
  if (!session || !secret) return false;
  const [payload, receivedSignature, ...rest] = session.split(".");
  if (rest.length || !payload || !receivedSignature || !/^\d+$/.test(payload)) return false;

  const issuedAt = Number(payload);
  const age = now - issuedAt;
  if (!Number.isSafeInteger(issuedAt) || age < -60 || age > ADMIN_SESSION_TTL_SECONDS) {
    return false;
  }
  return constantTimeEqual(receivedSignature, await signature(payload, secret));
}

export function adminSecretsMatch(received: string, expected: string | undefined): boolean {
  if (!expected) return false;
  return constantTimeEqual(received, expected);
}
