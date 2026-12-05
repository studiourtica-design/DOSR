import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { q } from '@/lib/db';

const COOKIE = 'dosr_session';

function key() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('SESSION_SECRET must be set to at least 32 characters.');
  return new TextEncoder().encode(s);
}

// The cookie only proves who the person is. Role, permissions and status are read from
// the database on every request, so archiving an account or changing a role takes effect at once.
export async function createSession(personnelId) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(personnelId))
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 8 * 3600,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export const getSession = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  let id;
  try {
    id = (await jwtVerify(token, key())).payload.sub;
  } catch {
    return null;
  }
  const [u] = await q(
    `SELECT p.id, p.personnel_code AS code, p.character_name AS name, p.status, p.role_id,
            d.code AS division, k.code AS rank_code, r.code AS role, c.code AS clearance
     FROM personnel p
     JOIN divisions d ON d.id = p.division_id
     JOIN ranks k ON k.id = p.rank_id
     JOIN roles r ON r.id = p.role_id
     JOIN clearance_levels c ON c.id = p.clearance_id
     WHERE p.id = ?`,
    [id],
  );
  if (!u || u.status !== 'active') return null;
  const perms = await q(
    `SELECT pm.code FROM role_permissions rp
     JOIN permissions pm ON pm.id = rp.permission_id
     WHERE rp.role_id = ? AND pm.is_active = 1`,
    [u.role_id],
  );
  return { ...u, perms: perms.map((x) => x.code) };
});

// Every panel page and every server action calls this itself.
export async function requirePerm(perm) {
  const me = await getSession();
  if (!me) redirect('/login');
  if (perm && !me.perms.includes(perm)) redirect('/panel?error=You%20do%20not%20have%20access%20to%20that%20page.');
  return me;
}
