import { q } from '@/lib/db';
import { requirePerm } from '@/lib/auth';
import Msg from '@/components/Msg';
import { createPersonnel, changeRank, resetPassword, toggleArchive } from '@/app/actions';

export const metadata = { title: 'Personnel | DOSR' };

export default async function Personnel({ searchParams }) {
  const me = await requirePerm('personnel.manage');
  const sp = await searchParams;
  const [people, divisions, ranks, roles, levels] = await Promise.all([
    q(`SELECT p.id, p.personnel_code, p.character_name, p.status,
              d.code AS division, k.code AS rank_code, r.code AS role, c.code AS clearance
       FROM personnel p
       JOIN divisions d ON d.id = p.division_id
       JOIN ranks k ON k.id = p.rank_id
       JOIN roles r ON r.id = p.role_id
       JOIN clearance_levels c ON c.id = p.clearance_id
       ORDER BY p.id`),
    q('SELECT id, code, name FROM divisions WHERE is_active = 1 ORDER BY display_order'),
    q('SELECT id, code, name FROM ranks WHERE is_active = 1 ORDER BY display_order'),
    q('SELECT id, name FROM roles WHERE is_active = 1 ORDER BY display_order'),
    q('SELECT id, name FROM clearance_levels WHERE is_active = 1 ORDER BY display_order'),
  ]);

  return (
    <>
      <p className="eyebrow">Personnel</p>
      <div className="head">
        <div>
          <h2>Personnel accounts</h2>
          <p className="mut" style={{ maxWidth: '60ch' }}>
            Create login accounts for members. The personnel code is generated from the division and rank you choose. You set the password the member will use to log in.
          </p>
        </div>
      </div>
      <Msg sp={sp} />

      <details className="card" style={{ marginBottom: '1.3rem' }}>
        <summary className="btn sm" style={{ display: 'inline-block' }}>+ New personnel</summary>
        <form action={createPersonnel}>
          <label htmlFor="name">Character name</label>
          <input id="name" name="name" required maxLength={120} placeholder="e.g. Mara Voss" />
          <div className="formgrid">
            <div><label htmlFor="division">Division</label>
              <select id="division" name="division" required defaultValue="">
                <option value="" disabled>Select division...</option>
                {divisions.map((d) => <option key={d.id} value={d.id}>{d.code} {d.name}</option>)}
              </select></div>
            <div><label htmlFor="rank">Rank</label>
              <select id="rank" name="rank" required defaultValue="">
                <option value="" disabled>Select rank...</option>
                {ranks.map((r) => <option key={r.id} value={r.id}>{r.code} {r.name}</option>)}
              </select></div>
            <div><label htmlFor="role">System role</label>
              <select id="role" name="role" required defaultValue="">
                <option value="" disabled>Select role...</option>
                {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select></div>
            <div><label htmlFor="clearance">Clearance level</label>
              <select id="clearance" name="clearance" required defaultValue="">
                <option value="" disabled>Select clearance...</option>
                {levels.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select></div>
          </div>
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required minLength={10} autoComplete="new-password" placeholder="At least 10 characters" />
          <p className="mut" style={{ fontSize: '.9rem' }}>The ID code is made after you save, for example DOSR-ER-SR-001.</p>
          <button className="btn">Create personnel</button>
        </form>
      </details>

      <div className="card tablebox">
        <table>
          <thead>
            <tr><th>ID</th><th>Name</th><th>Personnel code</th><th>Division</th><th>Rank</th><th>Role</th><th>Clearance</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {people.map((p) => (
              <tr key={p.id}>
                <td className="mut">{p.id}</td>
                <td>{p.character_name}</td>
                <td className="code">{p.personnel_code}</td>
                <td>{p.division}</td>
                <td>{p.rank_code}</td>
                <td className="code">{p.role}</td>
                <td>{p.clearance}</td>
                <td><span className={`tag ${p.status === 'active' ? 'on' : 'off'}`}>{p.status}</span></td>
                <td>
                  <div className="row">
                    <details>
                      <summary className="btn ghost sm">Reset pw</summary>
                      <form action={resetPassword}>
                        <input type="hidden" name="id" value={p.id} />
                        <label htmlFor={`pw${p.id}`}>New password</label>
                        <input id={`pw${p.id}`} name="password" type="password" required minLength={10} autoComplete="new-password" />
                        <button className="btn sm" style={{ marginTop: '.6rem' }}>Set password</button>
                      </form>
                    </details>
                    <details>
                      <summary className="btn ghost sm">Change rank</summary>
                      <form action={changeRank}>
                        <input type="hidden" name="id" value={p.id} />
                        <label htmlFor={`rk${p.id}`}>New rank</label>
                        <select id={`rk${p.id}`} name="rank" required defaultValue="">
                          <option value="" disabled>Select rank...</option>
                          {ranks.map((r) => <option key={r.id} value={r.id}>{r.code} {r.name}</option>)}
                        </select>
                        <button className="btn sm" style={{ marginTop: '.6rem' }}>Apply</button>
                      </form>
                    </details>
                    <form action={toggleArchive}>
                      <input type="hidden" name="id" value={p.id} />
                      <button className="btn ghost sm" disabled={p.id === me.id}>{p.status === 'active' ? 'Archive' : 'Restore'}</button>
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
