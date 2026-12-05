import Link from 'next/link';

export default function Home() {
  return (
    <>
      <section className="hero">
        <span className="sign">DOSR Facility, isolated rainforest continent</span>
        <h1>The dinosaurs are still alive.<br />So is the infection.</h1>
        <p>A long-term roleplay project about containment, research, and survival on a continent cut off from the outside world.</p>
        <Link className="btn" href="/lore">Read the lore</Link>
      </section>
      <div className="menu">
        <Link href="/lore"><b>Lore</b><span>Records from the archive</span></Link>
        <Link href="/structure"><b>Structure</b><span>Divisions and ranks</span></Link>
        <Link href="/characters"><b>Characters</b><span>The canon cast</span></Link>
        <Link href="/login"><b>Personnel login</b><span>Staff access only</span></Link>
      </div>
    </>
  );
}
