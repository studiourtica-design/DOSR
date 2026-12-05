import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { logout } from '@/app/actions';
import { RES, permsFor } from '@/lib/resources';

export const metadata = { title: 'Panel | DOSR' };

export default async function PanelLayout({ children }) {
  const me = await getSession();
  if (!me) redirect('/login');
  const can = (p) => me.perms.includes(p);

  const groups = {};
  for (const [slug, r] of Object.entries(RES)) {
    if (!can(permsFor(r).view)) continue;
    (groups[r.group] ||= []).push([slug, r.title]);
  }

  return (
    <div className="app">
      <aside>
        <Link className="logo" href="/">DOSR</Link>
        <span className="sub">Command console</span>
        <Link className="nav" href="/panel">Overview</Link>
        {can('personnel.manage') && <Link className="nav" href="/panel/personnel">Personnel</Link>}
        {Object.entries(groups).map(([group, items]) => (
          <div key={group}>
            <p className="grp">{group}</p>
            {items.map(([slug, title]) => (
              <Link key={slug} className="nav" href={`/panel/data/${slug}`}>{title}</Link>
            ))}
          </div>
        ))}
        {can('content.write') && (
          <div>
            <p className="grp">Content</p>
            <Link className="nav" href="/panel/logs">Lore logs</Link>
            <Link className="nav" href="/panel/characters">Characters</Link>
          </div>
        )}
        <div className="who">
          <Link className="btn ghost sm" href="/">Homepage</Link>
          <form action={logout}><button className="btn ghost sm">Sign out</button></form>
        </div>
      </aside>
      <div>
        <div className="topbar">
          <span className="dot" /> Online
          <span className="sp" />
          <span className="chip"><b>{me.name}</b><small className="code">{me.code}</small></span>
        </div>
        <main className="panel">{children}</main>
      </div>
    </div>
  );
}
