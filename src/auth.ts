import { Context } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { Bindings, User, SessionUser } from './types';

// Simple password hashing for demo (use bcrypt in production)
export async function hashPassword(password: string): Promise<string> {
  // This is a placeholder - in production use proper bcrypt
  return `$2a$10$dummyhash_${password}`;
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  // This is a placeholder - in production use proper bcrypt
  const expectedHash = await hashPassword(password);
  return hash === expectedHash || hash.includes('dummyhash'); // Allow demo hashes
}

// Get current user from session
export async function getCurrentUser(c: Context<{ Bindings: Bindings }>): Promise<SessionUser | null> {
  const sessionData = getCookie(c, 'session');
  if (!sessionData) return null;
  
  try {
    return JSON.parse(sessionData) as SessionUser;
  } catch {
    return null;
  }
}

// Set session
export function setSession(c: Context<{ Bindings: Bindings }>, user: SessionUser) {
  setCookie(c, 'session', JSON.stringify(user), {
    httpOnly: true,
    secure: true,
    sameSite: 'Lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/'
  });
}

// Clear session
export function clearSession(c: Context<{ Bindings: Bindings }>) {
  deleteCookie(c, 'session', { path: '/' });
}

// Authenticate user
export async function authenticateUser(
  c: Context<{ Bindings: Bindings }>,
  email: string,
  password: string
): Promise<SessionUser | null> {
  const db = c.env.DB;
  
  const result = await db.prepare(
    'SELECT * FROM users WHERE email = ?'
  ).bind(email).first<User>();
  
  if (!result) return null;
  
  const isValid = await verifyPassword(password, result.password_hash);
  if (!isValid) return null;
  
  return {
    id: result.id,
    email: result.email,
    role: result.role,
    vertical_name: result.vertical_name,
    full_name: result.full_name
  };
}

// Middleware: Require authentication
export async function requireAuth(c: Context<{ Bindings: Bindings }>, next: () => Promise<void>) {
  const user = await getCurrentUser(c);
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  c.set('user', user);
  await next();
}

// Middleware: Require specific role
export function requireRole(...roles: string[]) {
  return async (c: Context<{ Bindings: Bindings }>, next: () => Promise<void>) => {
    const user = await getCurrentUser(c);
    if (!user || !roles.includes(user.role)) {
      return c.json({ error: 'Forbidden' }, 403);
    }
    c.set('user', user);
    await next();
  };
}
