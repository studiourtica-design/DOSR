import Link from 'next/link';
import { login } from '@/app/actions';
import Msg from '@/components/Msg';

export const metadata = { title: 'Login | DOSR' };

export default async function LoginPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <div className="wrap">
      <nav className="top"><Link className="logo" href="/">DOSR</Link></nav>
      <form className="card login" action={login}>
        <h2>Personnel login</h2>
        <Msg sp={sp} />
        <label htmlFor="code">ID code</label>
        <input id="code" name="code" required autoComplete="username" placeholder="DOSR-ER-SR-001" maxLength={24} />
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" />
        <button className="btn">Sign in</button>
      </form>
    </div>
  );
}
