import Link from 'next/link';
import type { ReactNode } from 'react';

const TABS = [
  { href: '/reports', label: 'Overview' },
  { href: '/reports/agents', label: 'Agents' },
  { href: '/reports/sla', label: 'SLA and CSAT' },
];

export default function ReportsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="page-head" style={{ marginBottom: 8 }}>
        <div><h1>Reports</h1><p className="muted">Live figures from the database. Last 30 days unless noted.</p></div>
      </div>
      <nav className="tabs">
        {TABS.map((t) => <Link key={t.href} href={t.href}>{t.label}</Link>)}
        <a aria-disabled="true" title="Coming next">Knowledge base</a>
        <a aria-disabled="true" title="Coming next">Report builder</a>
      </nav>
      {children}
    </>
  );
}
