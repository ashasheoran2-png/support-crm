import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { Manrope, Inter } from 'next/font/google';
import './globals.css';

const manrope = Manrope({ subsets: ['latin'], weight: ['700', '800'], variable: '--font-manrope' });
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-inter' });

export const metadata = { title: 'Staze Support', description: 'Staze Support desk: agent, admin and analytics portals' };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const theme = (await cookies()).get('theme')?.value;
  const dataTheme = theme === 'light' || theme === 'dark' ? theme : undefined;
  return (
    <html lang="en" data-theme={dataTheme} className={`${manrope.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
