import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { STATUS_MAP, PRIORITY_MAP, slaInfo } from '@/lib/tickets';

export function Badge({ tone, children, dot = false }: { tone: string; children: ReactNode; dot?: boolean }) {
  return <span className={`badge b-${tone}${dot ? ' dot' : ''}`}>{children}</span>;
}

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS_MAP[status] ?? { label: status, tone: 'neutral' };
  return <Badge tone={s.tone} dot>{s.label}</Badge>;
}

export function PriorityBadge({ priority }: { priority: string }) {
  const p = PRIORITY_MAP[priority] ?? { label: priority, icon: '', tone: 'neutral' };
  return <Badge tone={p.tone}>{p.icon} {p.label}</Badge>;
}

export function SlaBadge({ state, due }: { state?: string | null; due?: string | null }) {
  const s = slaInfo(state, due);
  return <Badge tone={s.tone}>{s.text}</Badge>;
}

export function EmptyState({ icon = 'inbox', title, body, action }: { icon?: string; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="icon"><Icon name={icon} /></div>
      <h3>{title}</h3>
      <p>{body}</p>
      {action}
    </div>
  );
}

export function Kpi({ label, value, note, tone = 'muted' }: { label: string; value: ReactNode; note?: string; tone?: string }) {
  return (
    <div className="card kpi">
      <div className="muted">{label}</div>
      <div className="value num">{value}</div>
      {note && <div className={`muted`} style={{ color: tone === 'danger' ? 'var(--danger)' : tone === 'success' ? 'var(--success)' : undefined }}>{note}</div>}
    </div>
  );
}

export function Toggle({ on }: { on: boolean }) {
  return <span className={`toggle${on ? ' on' : ''}`} aria-hidden="true" />;
}

export function Avatar({ name }: { name: string | null | undefined }) {
  const i = (name ?? '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  return <span className="avatar" title={name ?? ''}>{i}</span>;
}
