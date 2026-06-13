// Password + session primitives. Uses Node's built-in scrypt (no native deps,
// Vercel-friendly). Sessions are opaque tokens stored hashed in DB.
import "server-only";
import { randomBytes, scrypt as scryptCb, timingSafeEqual, createHash } from "crypto";
import { cookies } from "next/headers";
import { promisify } from "util";
import { db } from "./db";

const scrypt = promisify(scryptCb) as (
  password: string | Buffer,
  salt: string | Buffer,
  keylen: number
) => Promise<Buffer>;

const SESSION_COOKIE = "metron_session";
const SESSION_DAYS = 30;

// ───────────────────────────────────────────────────────────────────
// Password hashing
// ───────────────────────────────────────────────────────────────────

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const salt = Buffer.from(parts[1], "hex");
  const expected = Buffer.from(parts[2], "hex");
  const actual = await scrypt(password, salt, expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

// ───────────────────────────────────────────────────────────────────
// Session tokens — opaque random; stored hashed
// ───────────────────────────────────────────────────────────────────

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.session.create({
    data: { userId, tokenHash: hashToken(token), expiresAt }
  });
  return token;
}

export async function setSessionCookie(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60
  });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: "COACH" | "CLIENT";
  coachId?: string;
  clientId?: string;
};

export async function getSession(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      user: {
        include: {
          coachProfile: { select: { id: true } },
          clientProfile: { select: { id: true } }
        }
      }
    }
  });
  if (!row) return null;
  if (row.expiresAt.getTime() < Date.now()) {
    await db.session.delete({ where: { id: row.id } }).catch(() => {});
    return null;
  }
  return {
    id: row.user.id,
    email: row.user.email,
    name: row.user.name,
    role: row.user.role as "COACH" | "CLIENT",
    coachId: row.user.coachProfile?.id,
    clientId: row.user.clientProfile?.id
  };
}

export async function requireCoach(): Promise<SessionUser & { coachId: string }> {
  const s = await getSession();
  if (!s || s.role !== "COACH" || !s.coachId) {
    throw new Error("UNAUTHORIZED_COACH");
  }
  return s as SessionUser & { coachId: string };
}

export async function requireClient(): Promise<SessionUser & { clientId: string }> {
  const s = await getSession();
  if (!s || s.role !== "CLIENT" || !s.clientId) {
    throw new Error("UNAUTHORIZED_CLIENT");
  }
  return s as SessionUser & { clientId: string };
}

export async function destroySession(token: string) {
  await db.session.delete({ where: { tokenHash: hashToken(token) } }).catch(() => {});
}

// ───────────────────────────────────────────────────────────────────
// Invite tokens (clients)
// ───────────────────────────────────────────────────────────────────

export async function createInviteToken(clientId: string): Promise<string> {
  const token = randomBytes(24).toString("base64url");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  // Replace existing
  await db.inviteToken.deleteMany({ where: { clientId } });
  await db.inviteToken.create({
    data: { clientId, tokenHash: hashToken(token), expiresAt }
  });
  return token;
}

export async function consumeInviteToken(token: string): Promise<{ clientId: string } | null> {
  const row = await db.inviteToken.findUnique({
    where: { tokenHash: hashToken(token) }
  });
  if (!row || row.consumedAt || row.expiresAt.getTime() < Date.now()) return null;
  return { clientId: row.clientId };
}

export async function markInviteConsumed(token: string) {
  await db.inviteToken.update({
    where: { tokenHash: hashToken(token) },
    data: { consumedAt: new Date() }
  });
}

export async function getInviteForClient(clientId: string): Promise<{ token: string | null; expiresAt: Date | null }> {
  // We can only return hash, not the original token. The original is only
  // shown to the coach immediately after creation.
  const row = await db.inviteToken.findUnique({ where: { clientId } });
  if (!row || row.consumedAt) return { token: null, expiresAt: null };
  // Caller can know there IS a live invite but not the raw token.
  return { token: "__hidden__", expiresAt: row.expiresAt };
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE;
