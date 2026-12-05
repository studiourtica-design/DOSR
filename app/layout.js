import './globals.css';
import { Orbitron, Rajdhani } from 'next/font/google';

const display = Orbitron({ subsets: ['latin'], variable: '--f-display', weight: ['500', '700'] });
const body = Rajdhani({ subsets: ['latin'], variable: '--f-body', weight: ['500', '600'] });

export const metadata = { title: 'DOSR', description: 'DOSR roleplay project' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
