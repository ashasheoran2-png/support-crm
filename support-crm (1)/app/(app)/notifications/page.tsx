import Link from 'next/link';
import { getContext } from '@/lib/auth';
import { describeEvent } from '@/lib/tickets';
import { EmptyState } from '@/components/ui';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'assigned', label: 'Assigned' },
  { key: 'sla', label: 'SLA alerts' },
  { key: 'system', label: 'System' },
];

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = 'all' } = await searchParams;
  const ctx = (await getContext())!;
  const { data } = await ctx.supabase.from('ticket_events')
    .select('id, event_type, created_at, new_values, ticket:tickets!ticket_events_ticket_fk(id, ticket_number, subject), actor:profiles!ticket_events_actor_fk(full_name)')
    .order('created_at', { ascending: false }).limit(100);

  const kind = (t: string) => (t === 'assigned' || t === 'auto_assigned' ? 'assigned' : t.startsWith('sla_') ? 'sla' : t === 'notification' || t === 'assignment_skipped' || t === 'automation_routed' ? 'system' : 'other');
  const rows = (data ?? []).filter((e: any) => tab === 'all' || kind(e.event_type) === tab);

  return (
    <>
      <div className="page-head"><div><h1>Notifications</h1><p className="muted">Recent activity on tickets you can see</p></div></div>
      <div className="tabs">{TABS.map((t) => <Link key={t.key} href={`/notifications?tab=${t.key}`} className={tab === t.key ? 'active' : ''}>{t.label}</Link>)}</div>
      {rows.length === 0 ? (
        <div className="card"><EmptyState icon="bell" title="You're all caught up" body="Nothing new in this tab." /></div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          {rows.map((e: any) => (
            <div key={e.id} className="queue-item" style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <strong>{describeEvent(e.event_type)}</strong>
                <div className="muted">
                  {e.ticket ? <Link href={`/tickets/${e.ticket.id}`}>#{e.ticket.ticket_number} {e.ticket.subject}</Link> : 'Deleted ticket'}
                  {e.new_values?.message ? ` · ${e.new_values.message}` : ''}
                </div>
              </div>
              <span className="muted">{new Date(e.created_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
