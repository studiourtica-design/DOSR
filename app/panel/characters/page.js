import { q } from '@/lib/db';
import { requirePerm } from '@/lib/auth';
import Msg from '@/components/Msg';
import { saveCharacter, deleteCharacter } from '@/app/actions';

export const metadata = { title: 'Characters | DOSR' };

function CharFields({ c, idp, divisions, ranks }) {
  return (
    <>
      <label htmlFor={`${idp}-n`}>Name</label>
      <input id={`${idp}-n`} name="name" required maxLength={120} defaultValue={c?.name ?? ''} />
      <label htmlFor={`${idp}-t`}>Title</label>
      <input id={`${idp}-t`} name="title" maxLength={120} placeholder="e.g. Chief Pathologist" defaultValue={c?.title ?? ''} />
      <div className="formgrid">
        <div><label htmlFor={`${idp}-d`}>Division</label>
          <select id={`${idp}-d`} name="division_id" defaultValue={c?.division_id ?? ''}>
            <option value="">None</option>
            {divisions.map((d) => <option key={d.id} value={d.id}>{d.code} {d.name}</option>)}
          </select></div>
        <div><label htmlFor={`${idp}-r`}>Rank</label>
          <select id={`${idp}-r`} name="rank_id" defaultValue={c?.rank_id ?? ''}>
            <option value="">None</option>
            {ranks.map((r) => <option key={r.id} value={r.id}>{r.code} {r.name}</option>)}
          </select></div>
        <div><label htmlFor={`${idp}-o`}>Display order</label>
          <input id={`${idp}-o`} name="display_order" type="number" min={0} defaultValue={c?.display_order ?? 0} /></div>
      </div>
      <label htmlFor={`${idp}-b`}>Public bio</label>
      <textarea id={`${idp}-b`} name="bio" rows={5} maxLength={5000} defaultValue={c?.bio ?? ''} />
      <label htmlFor={`${idp}-p`}>Photo (JPG, PNG, WebP or GIF, up to 4 MB)</label>
      <input id={`${idp}-p`} name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/gif" />
      {c?.photo_url && (
        <>
          <img src={c.photo_url} alt={`Current photo of ${c.name}`} width="90" style={{ display: 'block', marginTop: '.6rem' }} />
          <label><input type="checkbox" name="remove_photo" /> Remove the current photo</label>
        </>
      )}
    </>
  );
}

export default async function CharactersAdmin({ searchParams }) {
  await requirePerm('content.write');
  const sp = await searchParams;
  const [list, divisions, ranks] = await Promise.all([
    q(`SELECT c.id, c.name, c.title, c.division_id, c.rank_id, c.bio, c.photo_url, c.display_order,
              d.code AS division, k.code AS rank_code
       FROM characters c
       LEFT JOIN divisions d ON d.id = c.division_id
       LEFT JOIN ranks k ON k.id = c.rank_id
       ORDER BY c.display_order, c.id`),
    q('SELECT id, code, name FROM divisions WHERE is_active = 1 ORDER BY display_order'),
    q('SELECT id, code, name FROM ranks WHERE is_active = 1 ORDER BY display_order'),
  ]);
  return (
    <>
      <p className="eyebrow">Content</p>
      <div className="head">
        <div>
          <h2>Characters</h2>
          <p className="mut" style={{ maxWidth: '60ch' }}>Add canon characters with a photo. They appear as badges on the public Characters page, one after another.</p>
        </div>
      </div>
      <Msg sp={sp} />
      <details className="card" style={{ marginBottom: '1.3rem' }}>
        <summary className="btn sm" style={{ display: 'inline-block' }}>+ New character</summary>
        <form action={saveCharacter}>
          <CharFields c={null} idp="new" divisions={divisions} ranks={ranks} />
          <button className="btn" style={{ marginTop: '1rem' }}>Save character</button>
        </form>
      </details>
      <div className="card tablebox">
        <table>
          <thead><tr><th>Photo</th><th>Name</th><th>Division / rank</th><th>Title</th><th>Actions</th></tr></thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id}>
                <td>{c.photo_url ? <img src={c.photo_url} alt="" width="36" height="48" style={{ objectFit: 'cover', display: 'block' }} /> : '-'}</td>
                <td>{c.name}</td>
                <td>{[c.division, c.rank_code].filter(Boolean).join(' / ') || '-'}</td>
                <td>{c.title ?? '-'}</td>
                <td>
                  <div className="row">
                    <details>
                      <summary className="btn ghost sm">Edit</summary>
                      <form action={saveCharacter}>
                        <input type="hidden" name="id" value={c.id} />
                        <CharFields c={c} idp={`e${c.id}`} divisions={divisions} ranks={ranks} />
                        <button className="btn sm" style={{ marginTop: '.8rem' }}>Save</button>
                      </form>
                    </details>
                    <form action={deleteCharacter}>
                      <input type="hidden" name="id" value={c.id} />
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
