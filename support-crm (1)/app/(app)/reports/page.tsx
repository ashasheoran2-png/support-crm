import { getContext } from '@/lib/auth';
import { Kpi, EmptyState } from '@/components/ui';
import { STATUS_MAP, PRIORITY_MAP } from '@/lib/tickets';

const DAY = 86400000;
const hours = (ms: number) => (ms / 3600000).toFixed(1);

export default async function ReportsOverview() {
  const ctx = (await getContext())!;
  const since = new Date(Date.now() - 30 * DAY).toISOString();
  const { data } = await ctx.supabase.from('tickets')
    .select('id, status, priority, source, created_at, resolved_at, first_response_at, sla:ticket_sla_tracking(resolution_state, first_response_state)')
    .gte('created_at', since).limit(5000);
  const rows = (data ?? []) as any[];

  if (rows.length === 0) return <div className="card"><EmptyState icon="chart" title="No tickets in the last 30 days" body="Reports fill in as tickets are created and resolved." /></div>;

  const resolved = rows.filter((r) => r.resolved_at || r.status === 'resolved' || r.status === 'closed');
  const open = rows.filter((r) => !['resolved', 'closed'].includes(r.status));
  const frs = rows.filter((r) => r.first_response_at).map((r) => new Date(r.first_response_at).getTime() - new Date(r.created_at).getTime());
  const ress = resolved.filter((r) => r.resolved_at).map((r) => new Date(r.resolved_at).getTime() - new Date(r.created_at).getTime());
  const slaRows = rows.map((r) => r.sla?.[0]).filter(Boolean);
  const met = slaRows.filter((s) => s.resolution_state === 'met').length;
  const breached = slaRows.filter((s) => s.resolution_state === 'breached').length;
  const compliance = met + breached ? Math.round((met / (met + breached)) * 1000) / 10 : null;
  const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

  const days = Array.from({ length: 14 }, (_, i) => new Date(Date.now() - (13 - i) * DAY).toDateString());
  const perDay = days.map((d) => rows.filter((r) => new Date(r.created_at).toDateString() === d).length);
  const maxDay = Math.max(1, ...perDay);

  const countBy = (key: (r: any) => string) => rows.reduce<Record<string, number>>((acc, r) => { const k = key(r); acc[k] = (acc[k] ?? 0) + 1; return acc; }, {});
  const byStatus = countBy((r) => STATUS_MAP[r.status]?.label ?? r.status);
  const byPriority = countBy((r) => r.priority);
  const bySource = countBy((r) => r.source);
  const maxOf = (o: Record<string, number>) => Math.max(1, ...Object.values(o));

  return (
    <>
      <div className="grid cols-kpi" style={{ marginBottom: 20 }}>
        <Kpi label="Tickets created" value={rows.length} />
        <Kpi label="Resolved" value={resolved.length} />
        <Kpi label="Backlog" value={open.length} />
        <Kpi label="First response (avg)" value={`${hours(avg(frs))}h`} />
        <Kpi label="SLA compliance" value={compliance === null ? '—' : `${compliance}%`} tone={compliance !== null && compliance < 90 ? 'danger' : 'success'} note={`${breached} breached`} />
      </div>

      <div className="grid cols-2">
        <section className="card">
          <div className="row spread"><h3>Ticket trend</h3><div className="legend"><span>Created per day</span></div></div>
          <div className="bars" style={{ marginTop: 16 }} aria-label="Tickets created per day">
            {perDay.map((n, i) => <div key={i} title={`${days[i]}: ${n}`} style={{ height: `${(n / maxDay) * 100}%` }} />)}
          </div>
          <div className="row spread muted" style={{ marginTop: 6 }}><span>14 days ago</span><span>Today</span></div>
          <p className="muted" style={{ marginTop: 12 }}>Average resolution {hours(avg(ress))}h from creation.</p>
        </section>
        <section className="card">
          <h3>Tickets by source</h3>
          <div className="stack" style={{ marginTop: 12 }}>
            {Object.entries(bySource).map(([k, v]) => (
              <div key={k}><div className="row spread"><span>{k}</span><span className="num">{v}</span></div><div className="hbar"><span style={{ width: `${(v / maxOf(bySource)) * 100}%` }} /></div></div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid cols-3" style={{ marginTop: 20 }}>
        <section className="card">
          <h3>By status</h3>
          <div className="stack" style={{ marginTop: 12 }}>
            {Object.entries(byStatus).map(([k, v]) => <div key={k} className="row spread"><span>{k}</span><span className="num">{v}</span></div>)}
          </div>
        </section>
        <section className="card">
          <h3>By priority</h3>
          <div className="stack" style={{ marginTop: 12 }}>
            {Object.keys(PRIORITY_MAP).map((k) => (
              <div key={k}><div className="row spread"><span>{PRIORITY_MAP[k].icon} {PRIORITY_MAP[k].label}</span><span className="num">{byPriority[k] ?? 0}</span></div><div className="hbar"><span style={{ width: `${((byPriority[k] ?? 0) / maxOf(byPriority)) * 100}%` }} /></div></div>
            ))}
          </div>
        </section>
        <section className="card">
          <h3>Definitions</h3>
          <p className="muted" style={{ marginTop: 12 }}>First response: first public agent reply, excluding automated messages. Resolution: time to Resolved or Closed, with the clock paused while a ticket is Pending or On hold, per the brand's SLA policy.</p>
        </section>
      </div>
    </>
  );
}
