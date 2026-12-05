import { q } from '@/lib/db';
import { requirePerm } from '@/lib/auth';
import Msg from '@/components/Msg';
import { saveLog, deleteLog } from '@/app/actions';

export const metadata = { title: 'Lore logs | DOSR' };

function LogFields({ log, idp }) {
  return (
    <>
      <label htmlFor={`${idp}-t`}>Title</label>
      <input id={`${idp}-t`} name="title" required maxLength={200} defaultValue={log?.title ?? ''} />
      <label htmlFor={`${idp}-d`}>Log date (in-universe)</label>
      <input id={`${idp}-d`} name="log_date" required maxLength={80} placeholder="e.g. Day 214, 03:40" defaultValue={log?.log_date ?? ''} />
      <label htmlFor={`${idp}-b`}>Entry</label>
      <textarea id={`${idp}-b`} name="body" rows={9} required maxLength={20000} defaultValue={log?.body ?? ''} />
    </>
  );
}

export default async function Logs({ searchParams }) {
  await requirePerm('content.write');
  const sp = await searchParams;
  const logs = await q(
    `SELECT l.id, l.title, l.log_date, l.body, p.personnel_code AS author
     FROM lore_logs l LEFT JOIN personnel p ON p.id = l.author_id ORDER BY l.id`,
  );
  return (
    <>
      <p className="eyebrow">Content</p>
      <div className="head">
        <div>
          <h2>Lore logs</h2>
          <p className="mut" style={{ maxWidth: '60ch' }}>Write lore as log entries. They appear on the public Lore page in this order.</p>
        </div>
      </div>
      <Msg sp={sp} />
      <details className="card" style={{ marginBottom: '1.3rem' }}>
        <summary className="btn sm" style={{ display: 'inline-block' }}>+ New log</summary>
        <form action={saveLog}>
          <LogFields log={null} idp="new" />
          <button className="btn" style={{ marginTop: '1rem' }}>Save log</button>
        </form>
      </details>
      <div className="card tablebox">
        <table>
          <thead><tr><th>Log</th><th>Title</th><th>Date</th><th>Author</th><th>Actions</th></tr></thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="code">LOG-{String(l.id).padStart(3, '0')}</td>
                <td>{l.title}</td>
                <td>{l.log_date}</td>
                <td className="code">{l.author ?? '-'}</td>
                <td>
                  <div className="row">
                    <details>
                      <summary className="btn ghost sm">Edit</summary>
                      <form action={saveLog}>
                        <input type="hidden" name="id" value={l.id} />
                        <LogFields log={l} idp={`e${l.id}`} />
                        <button className="btn sm" style={{ marginTop: '.8rem' }}>Save</button>
                      </form>
                    </details>
                    <form action={deleteLog}>
                      <input type="hidden" name="id" value={l.id} />
                      <button className="btn ghost sm">Delete</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
