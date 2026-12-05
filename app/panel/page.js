import { q } from '@/lib/db';
import { requirePerm } from '@/lib/auth';
import Msg from '@/components/Msg';

export default async function Overview({ searchParams }) {
  const me = await requirePerm();
  const sp = await searchParams;
  const [c] = await q(
    `SELECT (SELECT COUNT(*) FROM personnel WHERE status = 'active') AS people,
            (SELECT COUNT(*) FROM lore_logs) AS logs,
            (SELECT COUNT(*) FROM characters) AS characters`,
  );
  return (
    <>
      <div className="readout"><span className="src">{me.division}</span><b>{me.code}</b></div>
      <Msg sp={sp} />
      <h2>Welcome, {me.name}</h2>
      <p className="mut">Role: {me.role} · Rank: {me.rank_code} · Clearance: {me.clearance}</p>
      <div className="stats">
        <div className="card"><b>{c.people}</b><span>Active personnel</span></div>
        <div className="card"><b>{c.logs}</b><span>Lore logs</span></div>
        <div className="card"><b>{c.characters}</b><span>Characters</span></div>
      </div>
      {me.division === 'ER' && (
        <p className="msg">The Ethics and Risk division is advisory only: it can recommend, but has no authority to decide.</p>
      )}
    </>
  );
}
