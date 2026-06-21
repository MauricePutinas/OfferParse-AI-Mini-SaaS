import { cookies } from 'next/headers';
import { createHmac, randomBytes, scrypt as _scrypt, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { prisma } from './db';

const scrypt = promisify(_scrypt) as (
  password: string,
  salt: string,
  keylen: number,
) => Promise<Buffer>;

const SESSION_COOKIE = 'op_session';
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days (seconds)

function authSecret(): string {
  return process.env.AUTH_SECRET || 'insecure-dev-secret-change-me';
}

// ── Password hashing (scrypt, no native deps) ───────────────────────────────

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = await scrypt(password, salt, 64);
  return `${salt}:${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const derived = await scrypt(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (keyBuf.length !== derived.length) return false;
  return timingSafeEqual(keyBuf, derived);
}

// ── Signed session tokens ───────────────────────────────────────────────────

function sign(payload: string): string {
  return createHmac('sha256', authSecret()).update(payload).digest('hex');
}

function createToken(userId: string): string {
  const issued = Math.floor(Date.now() / 1000);
  const payload = `${userId}.${issued}`;
  return `${payload}.${sign(payload)}`;
}

function verifyToken(token: string | undefined): { userId: string } | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [userId, issued, sig] = parts;
  const payload = `${userId}.${issued}`;
  const expected = sign(payload);
  if (sig.length !== expected.length) return null;
  try {
    if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  } catch {
    return null;
  }
  const issuedNum = Number(issued);
  if (!Number.isFinite(issuedNum)) return null;
  if (Math.floor(Date.now() / 1000) - issuedNum > SESSION_MAX_AGE) return null;
  return { userId };
}

// ── Cookie helpers (Next.js 15 – cookies() is async) ────────────────────────

export async function createSession(userId: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, createToken(userId), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export type SessionUser = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  isDemo: boolean;
};

/** Returns the authenticated user or null. Safe to call in any server context. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const verified = verifyToken(token);
  if (!verified) return null;

  const user = await prisma.user.findUnique({
    where: { id: verified.userId },
    select: { id: true, email: true, name: true, role: true, isDemo: true },
  });
  return user;
}

export function isAdmin(user: { role: string } | null): boolean {
  return user?.role === 'ADMIN';
}
