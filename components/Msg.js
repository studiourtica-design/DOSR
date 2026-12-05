export default function Msg({ sp }) {
  const error = sp?.error && String(sp.error).slice(0, 200);
  const ok = sp?.ok && String(sp.ok).slice(0, 200);
  if (error) return <p className="msg bad" role="alert">{error}</p>;
  if (ok) return <p className="msg ok" role="status">{ok}</p>;
  return null;
}
