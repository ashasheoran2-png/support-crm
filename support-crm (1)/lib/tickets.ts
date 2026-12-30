// Status, priority and SLA presentation rules (design PDF: "Status, priority and SLA badges")

export const STATUS_MAP: Record<string, { label: string; tone: string }> = {
  open: { label: 'Open', tone: 'info' },
  in_progress: { label: 'Open', tone: 'info' },
  pending_customer: { label: 'Pending', tone: 'warn' },
  pending_internal: { label: 'On hold', tone: 'hold' },
  resolved: { label: 'Resolved', tone: 'success' },
  closed: { label: 'Closed', tone: 'neutral' },
};

export const PRIORITY_MAP: Record<string, { label: string; icon: string; tone: string }> = {
  urgent: { label: 'Urgent', icon: '▲▲', tone: 'danger' },
  high: { label: 'High', icon: '▲', tone: 'warn' },
  normal: { label: 'Medium', icon: '▬', tone: 'info' },
  low: { label: 'Low', icon: '▼', tone: 'neutral' },
};

export const OPEN_STATUSES = ['open', 'in_progress', 'pending_customer', 'pending_internal'];

export const VIEWS = [
  { key: 'all', label: 'All open' },
  { key: 'mine', label: 'My open tickets' },
  { key: 'unassigned', label: 'Unassigned' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'urgent', label: 'Urgent and high' },
  { key: 'waiting', label: 'Waiting on customer' },
  { key: 'at_risk', label: 'SLA at risk' },
];

export function fmtDuration(ms: number): string {
  const abs = Math.abs(ms);
  const totalMin = Math.floor(abs / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ${h % 24}h`;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  return `${m}m`;
}

/** SLA pill text and tone. state comes from ticket_sla_tracking.resolution_state. */
export function slaInfo(state: string | null | undefined, due: string | null | undefined, now = Date.now()) {
  if (!due) return { tone: 'neutral', text: 'No SLA' };
  if (state === 'met') return { tone: 'success', text: '✓ Met' };
  if (state === 'paused') return { tone: 'neutral', text: '⏸ Paused' };
  const left = new Date(due).getTime() - now;
  if (state === 'breached' || left < 0) return { tone: 'danger', text: `⚠ Breached ${fmtDuration(now - new Date(due).getTime())}` };
  const text = `⏱ ${fmtDuration(left)} left`;
  return { tone: left < 2 * 3600 * 1000 ? 'warn' : 'success', text };
}

export function initials(name: string | null | undefined) {
  return (name ?? '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
}

export function describeEvent(type: string) {
  const map: Record<string, string> = {
    ticket_created: 'created a ticket', assigned: 'assigned a ticket', auto_assigned: 'auto-assigned a ticket',
    automation_routed: 'routed a ticket by automation', status_or_priority_changed: 'changed status or priority',
    note_added: 'added a private note', reply_queued: 'queued a reply', reply_sent: 'sent a reply',
    sla_breached: 'SLA breached', sla_warning: 'SLA warning', notification: 'raised an alert',
    assignment_skipped: 'skipped auto-assignment',
  };
  return map[type] ?? type.replaceAll('_', ' ');
}
