import { notFound } from 'next/navigation';
import { q } from '@/lib/db';
import { requirePerm } from '@/lib/auth';
import { RES, permsFor } from '@/lib/resources';
import Msg from '@/components/Msg';
import { saveResource, deleteResource } from '@/app/actions';

export default async function DataPage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const r = RES[slug];
  if (!r) notFound();
  const need = permsFor(r);
  const me = await requirePerm(need.view);
  const canEdit = me.perms.includes(need.edit);

  const rows = r.parent
    ? await q(`SELECT s.id, s.division_id, s.name, s.display_order, s.is_active, d.code AS parent_code
               FROM subdivisions s JOIN divisions d ON d.id = s.division_id
               ORDER BY d.display_order, s.display_order, s.id`)
    : await q(`SELECT id, code, name, display_order, is_active FROM ${r.table} ORDER BY display_order, id`);
  const parents = r.parent ? await q('SELECT id, code, name FROM divisions ORDER BY display_order') : [];

  const Fields = ({ row, idp }) => (
    <>
      {r.parent ? (
        <>
          <label htmlFor={`${idp}-p`}>Division</label>
          <select id={`${idp}-p`} name="division_id" required defaultValue={row?.division_id ?? ''}>
            <option value="" disabled>Select division...</option>
            {parents.map((d) => <option key={d.id} value={d.id}>{d.code} {d.name}</option>)}
          </select>
        </>
      ) : (
        <>
          <label htmlFor={`${idp}-c`}>Code</label>
          <input id={`${idp}-c`} name="code" required maxLength={64} defaultValue={row?.code ?? ''} />
        </>
      )}
      <label htmlFor={`${idp}-n`}>Name</label>
      <input id={`${idp}-n`} name="name" required maxLength={150} defaultValue={row?.name ?? ''} />
      <div className="formgrid">
        <div><label htmlFor={`${idp}-o`}>Display order</label>
          <input id={`${idp}-o`} name="display_order" type="number" min={0} defaultValue={row?.display_order ?? rows.length + 1} /></div>
        <div><label htmlFor={`${idp}-a`}>Active</label>
          <select id={`${idp}-a`} name="is_active" defaultValue={String(row?.is_active ?? 1)}>
            <option value="1">1 (active)</option><option value="0">0 (inactive)</option>
          </select></div>
      </div>
    </>
  );

  return (
    <>
      <p className="eyebrow">{r.group}</p>
      <div className="head">
        <div><h2>{r.title}</h2><p className="mut">{r.desc}</p></div>
      </div>
      <Msg sp={sp} />
      {!canEdit && <p className="msg">You can view this list but not change it.</p>}

      {canEdit && (
        <details className="card" style={{ marginBottom: '1.3rem' }}>
          <summary className="btn sm" style={{ display: 'inline-block' }}>+ New</summary>
          <form action={saveResource}>
            <input type="hidden" name="slug" value={slug} />
            <Fields row={null} idp="new" />
            <button className="btn" style={{ marginTop: '1rem' }}>Save</button>
          </form>
        </details>
      )}

      <div className="card tablebox">
        <table>
          <thead>
            <tr><th>ID</th><th>{r.parent ? 'Division' : 'Code'}</th><th>Name</th><th>Order</th><th>Active</th>{canEdit && <th>Actions</th>}</tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="mut">{row.id}</td>
                <td className="code">{r.parent ? row.parent_code : row.code}</td>
                <td>{row.name}</td>
                <td>{row.display_order}</td>
                <td><span className={`tag ${row.is_active ? 'on' : 'off'}`}>{row.is_active ? 'active' : 'inactive'}</span></td>
                {canEdit && (
                  <td>
                    <div className="row">
                      <details>
                        <summary className="btn ghost sm">Edit</summary>
                        <form action={saveResource}>
                          <input type="hidden" name="slug" value={slug} />
                          <input type="hidden" name="id" value={row.id} />
                          <Fields row={row} idp={`e${row.id}`} />
                          <button className="btn sm" style={{ marginTop: '.8rem' }}>Save</button>
                        </form>
                      </details>
                      <form action={deleteResource}>
                        <input type="hidden" name="slug" value={slug} />
                        <input type="hidden" name="id" value={row.id} />
                        <button className="btn ghost sm">Delete</button>
                      </form>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
