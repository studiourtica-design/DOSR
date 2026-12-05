import { q } from '@/lib/db';

export const metadata = { title: 'Structure | DOSR' };

export default async function Structure() {
  const [divs, subs, ranks] = await Promise.all([
    q('SELECT id, code, name FROM divisions WHERE is_active = 1 ORDER BY display_order'),
    q('SELECT division_id, name FROM subdivisions WHERE is_active = 1 ORDER BY display_order'),
    q('SELECT code, name FROM ranks WHERE is_active = 1 ORDER BY display_order'),
  ]);
  return (
    <main className="page">
      <h1>Structure</h1>
      <div className="grid">
        {divs.map((d) => (
          <div className="card" key={d.id}>
            <h3><span className="code">{d.code}</span> {d.name}</h3>
            <p className="mut">{subs.filter((s) => s.division_id === d.id).map((s) => s.name).join(', ')}</p>
          </div>
        ))}
      </div>
      <h2>Ranks</h2>
      <div className="card tablebox">
        <table>
          <thead><tr><th>Code</th><th>Rank</th></tr></thead>
          <tbody>
            {ranks.map((r) => (<tr key={r.code}><td className="code">{r.code}</td><td>{r.name}</td></tr>))}
          </tbody>
        </table>
      </div>
      <p className="mut">Personnel codes look like <span className="code">DOSR-ER-SR-001</span>: division, rank, then a running number. The code changes when the rank changes.</p>
    </main>
  );
}
