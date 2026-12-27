const COOKIE_NAME = "vb_admin_session";
const SESSION_TTL_SECONDS = 43200; // 12 hours

function toHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function signValue(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return toHex(sig);
}

function parseCookieHeader(header: string | null): Map<string, string> {
  const map = new Map<string, string>();
  if (!header) return map;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try {
      map.set(k, decodeURIComponent(v));
    } catch {
      map.set(k, v);
    }
  }
  return map;
}

/**
 * Admin login is disabled unless ADMIN_SESSION_SECRET is configured.
 * There is deliberately no fallback secret: a hardcoded default would let
 * anyone forge an admin session cookie on a misconfigured deployment.
 */
export function isAdminAuthConfigured(secret?: string): boolean {
  return Boolean(secret && secret.trim().length > 0);
}

export async function createAdminSetCookie(secret?: string): Promise<string> {
  if (!isAdminAuthConfigured(secret)) {
    throw new Error("ADMIN_SESSION_SECRET is not configured.");
  }
  const issuedAt = Date.now().toString();
  const sig = await signValue(issuedAt, (secret as string).trim());
  const token = `${issuedAt}.${sig}`;
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}`;
}

export function clearAdminSetCookie(): string {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

export async function isAdminRequestAuthenticated(
  request: Request,
  secret?: string
): Promise<boolean> {
  if (!isAdminAuthConfigured(secret)) return false;

  const cookies = parseCookieHeader(request.headers.get("Cookie"));
  const token = cookies.get(COOKIE_NAME);
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [issuedAt, sig] = parts;
  if (!issuedAt || !sig || !/^\d+$/.test(issuedAt)) return false;

  const expected = await signValue(issuedAt, (secret as string).trim());
  if (sig.length !== expected.length) return false;

  let diff = 0;
  for (let i = 0; i < sig.length; i++) {
    diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  if (diff !== 0) return false;

  const ageMs = Date.now() - Number(issuedAt);
  return Number.isFinite(ageMs) && ageMs >= 0 && ageMs < SESSION_TTL_SECONDS * 1000;
}
