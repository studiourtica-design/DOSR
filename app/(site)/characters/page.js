import { q } from '@/lib/db';

export const metadata = { title: 'Characters | DOSR' };

export default async function Characters() {
  const list = await q(
    `SELECT c.id, c.name, c.title, c.bio, c.photo_url, d.code AS division, k.code AS rank_code
     FROM characters c
     LEFT JOIN divisions d ON d.id = c.division_id
     LEFT JOIN ranks k ON k.id = c.rank_id
     WHERE c.is_published = 1 ORDER BY c.display_order, c.id`,
  );
  return (
    <main className="page">
      <h1>Characters</h1>
      <p className="mut">The canon cast of DOSR. Select Bio on a badge to read more.</p>
      <div className="stage">
        <div className="badges">
          {list.map((c) => {
            const line = [c.division, c.rank_code].filter(Boolean).join(' / ');
            return (
              <article className="badge" key={c.id}>
                <div className="bh">DOSR</div>
                <div className="bp">
                  {c.title && <span className="bt">{c.title}</span>}
                  {c.photo_url ? <img src={c.photo_url} alt={`Portrait of ${c.name}`} /> : <span className="bno">No photo</span>}
                </div>
                <div className="bn">{c.name}</div>
                {line && <div className="bs">{line}</div>}
                {c.bio && (<details className="bd"><summary>Bio</summary><p>{c.bio}</p></details>)}
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
