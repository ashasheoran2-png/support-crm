import Link from 'next/link';
import { getContext } from '@/lib/auth';
import { Kpi, PriorityBadge, SlaBadge, StatusBadge, Avatar, EmptyState } from '@/components/ui';
import { OPEN_STATUSES, describeEvent as describe } from '@/lib/tickets';

export default async function DashboardPage() {
  const ctx = (await getContext())!;
  const s = ctx.supabase;
  const now = Date.now();
  const today = new Date().toDateString();

  const { data: rows } = await s.from('tickets')
    .select('id, ticket_number, subject, status, priority, assignee_id, customer:customers!tickets_customer_fk(name), assignee:profiles!tickets_assignee_fk(full_name), sla:ticket_sla_tracking(resolution_due_at, resolution_state)')
    .order('updated_at', { ascending: false }).limit(500);
  const { data: events } = await s.from('ticket_events')
    .select('id, event_type, created_at, ticket:tickets!ticket_events_ticket_fk(ticket_number, subject), actor:profiles!ticket_events_actor_fk(full_name)')
    .order('created_at', { ascending: false }).limit(8);

  type Row = { id: string; ticket_number: number; subject: string; status: string; priority: string; assignee_id: string | null; customer: { name: string } | null; assignee: { full_name: string | null } | null; sla: { resolution_due_at: string; resolution_state: string }[] | null };
  const all = (rows ?? []) as unknown as Row[];
  const open = all.filter((r) => OPEN_STATUSES.includes(r.status));
  const mine = open.filter((r) => r.assignee_id === ctx.user.id).sort((a, b) => dueOf(a) - dueOf(b));
  const dueToday = open.filter((r) => { const d = dueOf(r); return d !== Infinity && new Date(d).toDateString() === today; }).length;
  const overdue = open.filter((r) => dueOf(r) < now).length;
  const breaches = all.filter((r) => r.sla?.[0]?.resolution_state === 'breached').length;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = (ctx.profile?.full_name ?? '').split(' ')[0];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{greet}{firstName ? `, ${firstName}` : ''}</h1>
          <p className="muted">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} · you have {dueToday} tickets due today</p>
        </div>
        <div className="row">
          <Link className="btn secondary" href="/reports">View reports</Link>
          <Link className="btn" href="/tickets/new">New ticket</Link>
        </div>
      </div>

      <div className="grid cols-kpi" style={{ marginBottom: 20 }}>
        <Kpi label="My open tickets" value={mine.length} />
        <Kpi label="Unresolved (team)" value={open.length} />
        <Kpi label="Due today" value={dueToday} />
        <Kpi label="Overdue" value={overdue} tone={overdue ? 'danger' : undefined} note={overdue ? 'Past resolution target' : 'None overdue'} />
        <Kpi label="SLA breaches" value={breaches} tone={breaches ? 'danger' : undefined} />
      </div>

      <div className="grid cols-2">
        <section className="card">
          <div className="row spread" style={{ marginBottom: 12 }}>
            <div><h3>My priority queue</h3><span className="muted">Sorted by SLA urgency</span></div>
            <Link href="/inbox?view=mine" className="btn secondary sm">View all</Link>
          </div>
          {mine.length === 0 ? (
            <EmptyState title="Inbox zero" body="No tickets are assigned to you. New tickets will appear here instantly." action={<Link className="btn secondary sm" href="/inbox">Open the queue</Link>} />
          ) : (
            <div className="table-wrap" style={{ maxHeight: 'none' }}>
              <table>
                <thead><tr><th>ID</th><th>Subject</th><th>Priority</th><th>SLA</th></tr></thead>
                <tbody>
                  {mine.slice(0, 6).map((r) => (
                    <tr key={r.id}>
                      <td className="num"><strong>#{r.ticket_number}</strong></td>
                      <td className="subject"><Link href={`/tickets/${r.id}`}>{r.subject}</Link><span className="muted">{r.customer?.name}</span></td>
                      <td><PriorityBadge priority={r.priority} /></td>
                      <td><SlaBadge state={r.sla?.[0]?.resolution_state} due={r.sla?.[0]?.resolution_due_at} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="card">
          <div className="row spread" style={{ marginBottom: 12 }}><h3>Team activity</h3><span className="online">Live</span></div>
          {(events ?? []).length === 0 && <p className="muted">No activity yet.</p>}
          <div className="stack">
            {(events ?? []).map((e: any) => (
              <div key={e.id} className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
                <Avatar name={e.actor?.full_name ?? 'System'} />
                <div>
                  <div><strong>{e.actor?.full_name ?? 'System'}</strong> · {describe(e.event_type)}</div>
                  <div className="muted">#{e.ticket?.ticket_number} {e.ticket?.subject} · {new Date(e.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}

function dueOf(r: { status: string; sla: { resolution_due_at: string }[] | null }) {
  const d = r.sla?.[0]?.resolution_due_at;
  return d ? new Date(d).getTime() : Infinity;
}

