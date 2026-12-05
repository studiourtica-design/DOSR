import Link from 'next/link';
import { getSession } from '@/lib/auth';

export default async function SiteLayout({ children }) {
  const me = await getSession();
  return (
    <div className="wrap">
      <nav className="top">
        <Link className="logo" href="/">DOSR</Link>
        <Link href="/lore">Lore</Link>
        <Link href="/structure">Structure</Link>
        <Link href="/characters">Characters</Link>
        <Link className="btn sm" href={me ? '/panel' : '/login'}>{me ? 'Panel' : 'Login'}</Link>
      </nav>
      {children}
    </div>
  );
}
