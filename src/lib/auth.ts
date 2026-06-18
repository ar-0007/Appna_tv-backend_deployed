// Simple single-admin auth (no Supabase Auth needed).
// Change these here, or override via .env.local (ADMIN_EMAIL / ADMIN_PASSWORD / AUTH_SECRET).

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@apnatv.com";
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "apnatv2026";

export const SESSION_COOKIE = "apnatv_session";
// Opaque server-side session value stored in the httpOnly cookie. Hardcoded
// fallback so it works without extra setup; set AUTH_SECRET in prod.
export const SESSION_TOKEN =
  process.env.AUTH_SECRET || "apnatv-7f3c1e9a8b2d4f6e-session";

export function checkCreds(email: string, password: string): boolean {
  return (
    email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
    password === ADMIN_PASSWORD
  );
}
