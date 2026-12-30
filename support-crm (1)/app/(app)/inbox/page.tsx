import Link from 'next/link';
import { getContext } from '@/lib/auth';
import { VIEWS, OPEN_STATUSES, STATUS_MAP, PRIORITY_MAP } from '@/lib/tickets';
import { PriorityBadge, SlaBadge, StatusBadge, Avatar, EmptyState } from '@/components/ui';
import { bulkTicketAction } from '../actions';

type SP = { view?: string; status?: string; priority?: string; brand?: string; q?: string };

type Row = {
  id: string; ticket_number: number; subject: string; status: string; priority: string; brand_id: string;
  assignee_id: string | null; team_id: string | null; updated_at: string; last_activity_at: string;
  brand: { name: string } | null; customer: { name: string; primary_email: string | null } | null;
  assignee: { full_name: string | null } | null; team: { name: string } | null;
  sla: { resolution_due_at: string; resolution_state: string }[] | null;
};

function inView(r: Row, view: string, uid: string, now: number) {
  const due = r.sla?.[0]?.resolution_due_at ? new Date(r.sla[0].resolution_due_at).getTime() : null;
  const open = OPEN_STATUSES.includes(r.status);
  switch (view) {
    case 'mine': return open && r.assignee_id === uid;
    case 'unassigned': return open && !r.assignee_id;
    case 'overdue': return open && (r.sla?.[0]?.resolution_state === 'breached' || (due !== null && due < now));
    case 'urgent': return open && (r.priority === 'urgent' || r.priority === 'high');
    case 'waiting': return r.status === 'pending_customer';
    case 'at_risk': return open && due !== null && due > now && due - now < 2 * 3600 * 1000;
    default: return open;
  }
}

export default async function InboxPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const ctx = (await getContext())!;
  const view = sp.view ?? 'all';
  const now = Date.now();

  const { data } = await ctx.supabase.from('tickets')
    .select(`id, ticket_number, subject, status, priority, brand_id, assignee_id, team_id, updated_at, last_activity_at,
      brand:brands!tickets_brand_fk(name), customer:customers!tickets_customer_fk(name, primary_email),
      assignee:profiles!tickets_assignee_fk(full_name), team:teams!tickets_team_fk(name),
      sla:ticket_sla_tracking(resolution_due_at, resolution_state)`)
    .order('last_activity_at', { ascending: false }).limit(300);
  const { data: brands } = await ctx.supabase.from('brands').select('id, name').order('name');

  const all = (data ?? []) as unknown as Row[];
  const counts = Object.fromEntries(VIEWS.map((v) => [v.key, all.filter((r) => inView(r, v.key, ctx.user.id, now)).length]));
  const q = (sp.q ?? '').toLowerCase();
  const rows = all.filter((r) => inView(r, view, ctx.user.id, now))
    .filter((r) => !sp.status || r.status === sp.status)
    .filter((r) => !sp.priority || r.priority === sp.priority)
    .filter((r) => !sp.brand || r.brand_id === sp.brand)
    .filter((r) => !q || r.subject.toLowerCase().includes(q) || String(r.ticket_number).includes(q) || (r.customer?.name ?? '').toLowerCase().includes(q));

  const qs = (over: Record<string, string>) => {
    const p = new URLSearchParams({ ...(sp as Record<string, string>), ...over });
    return `/inbox?${p.toString()}`;
  };

  return (
    <div className="grid" style={{ gridTemplateColumns: '220px minmax(0,1fr)', alignItems: 'start' }}>
      <aside className="card sidebar-list" style={{ padding: 12 }}>
        <div className="muted" style={{ padding: '4px 10px 8px' }}>Saved views</div>
        {VIEWS.map((v) => (
          <Link key={v.key} href={qs({ view: v.key })} className={view === v.key ? 'active' : ''}>
            <span>{v.label}</span><span className="badge b-neutral num">{counts[v.key]}</span>
          </Link>
        ))}
      </aside>

      <section>
        <div className="page-head" style={{ marginBottom: 12 }}>
          <div>
            <h1>{VIEWS.find((v) => v.key === view)?.label ?? 'Tickets'}</h1>
            <p className="muted">{rows.length} tickets · updated just now</p>
          </div>
        </div>

        <form className="row" method="get" style={{ marginBottom: 12 }}>
          <input type="hidden" name="view" value={view} />
          <input name="q" defaultValue={sp.q ?? ''} placeholder="Search subject, customer or #" style={{ maxWidth: 260 }} />
          <select name="status" defaultValue={sp.status ?? ''} style={{ width: 'auto' }}>
            <option value="">Any status</option>
            {Object.keys(STATUS_MAP).map((s) => <option key={s} value={s}>{STATUS_MAP[s].label} ({s})</option>)}
          </select>
          <select name="priority" defaultValue={sp.priority ?? ''} style={{ width: 'auto' }}>
            <option value="">Any priority</option>
            {Object.keys(PRIORITY_MAP).map((p) => <option key={p} value={p}>{PRIORITY_MAP[p].label}</option>)}
          </select>
          <select name="brand" defaultValue={sp.brand ?? ''} style={{ width: 'auto' }}>
            <option value="">All brands</option>
            {(brands ?? []).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <button className="btn secondary" type="submit">Apply</button>
          <Link className="btn ghost" href={`/inbox?view=${view}`}>Clear</Link>
        </form>

        <form action={bulkTicketAction}>
          <div className="row spread" style={{ marginBottom: 8 }}>
            <div className="row">
              <select name="bulk_action" defaultValue="assign_me" style={{ width: 'auto' }}>
                <option value="assign_me">Assign to me</option>
                <option value="status">Set status</option>
                <option value="priority">Set priority</option>
              </select>
              <select name="bulk_value" defaultValue="resolved" style={{ width: 'auto' }}>
                {Object.keys(STATUS_MAP).map((s) => <option key={s} value={s}>{STATUS_MAP[s].label} ({s})</option>)}
                {Object.keys(PRIORITY_MAP).map((p) => <option key={p} value={p}>Priority: {p}</option>)}
              </select>
              <button className="btn secondary sm" type="submit">Apply to selected</button>
            </div>
            <span className="muted">Select rows with the checkboxes</span>
          </div>

          {rows.length === 0 ? (
            <div className="card">
              <EmptyState title="No tickets match these filters." body="Try clearing filters or switching saved view." action={<Link className="btn secondary sm" href={`/inbox?view=${view}`}>Clear filters</Link>} />
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 36 }}><span className="sr-only" /></th>
                    <th>ID</th><th>Subject</th><th>Status</th><th>Priority</th><th>SLA</th><th>Agent</th><th>Group</th><th>Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td><input type="checkbox" name="ids" value={r.id} style={{ width: 16, minHeight: 16 }} aria-label={`Select #${r.ticket_number}`} /></td>
                      <td className="num"><strong>#{r.ticket_number}</strong></td>
                      <td className="subject"><Link href={`/tickets/${r.id}`}>{r.subject}</Link><span className="muted">{r.customer?.name}{r.brand ? ` · ${r.brand.name}` : ''}</span></td>
                      <td><StatusBadge status={r.status} /></td>
                      <td><PriorityBadge priority={r.priority} /></td>
                      <td><SlaBadge state={r.sla?.[0]?.resolution_state} due={r.sla?.[0]?.resolution_due_at} /></td>
                      <td>{r.assignee ? <span className="row" style={{ flexWrap: 'nowrap' }}><Avatar name={r.assignee.full_name} />{r.assignee.full_name}</span> : <span className="muted">Unassigned</span>}</td>
                      <td>{r.team?.name ?? <span className="muted">—</span>}</td>
                      <td className="muted">{new Date(r.last_activity_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
