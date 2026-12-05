import { q } from '@/lib/db';

export const metadata = { title: 'Lore | DOSR' };

export default async function Lore() {
  const logs = await q(
    `SELECT l.id, l.title, l.log_date, l.body, p.character_name AS author
     FROM lore_logs l LEFT JOIN personnel p ON p.id = l.author_id
     WHERE l.is_published = 1 ORDER BY l.id`,
  );
  return (
    <main className="page" style={{ maxWidth: '70ch' }}>
      <h1>Lore</h1>
      <p className="mut">Records from the DOSR archive.</p>
      {logs.length === 0 && <p className="mut">No logs have been filed yet.</p>}
      {logs.map((l) => (
        <article className="log" key={l.id}>
          <div className="lh">
            <b>LOG-{String(l.id).padStart(3, '0')}</b>
            <span>{l.log_date}</span>
            {l.author && <span>{l.author}</span>}
          </div>
          <h3>{l.title}</h3>
          <p>{l.body}</p>
        </article>
      ))}
    </main>
  );
}
