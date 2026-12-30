import { getContext } from '@/lib/auth';
import { Kpi, PriorityBadge, EmptyState } from '@/components/ui';
import { PRIORITY_MAP } from '@/lib/tickets';

export default async function SlaReport() {
  const ctx = (await getContext())!;
  const since = new Date(Date.now() - 30 * 86400000).toISOString();
  const { data } = await ctx.supabase.from('tickets').select('priority, sla:ticket_sla_tracking(resolution_state, first_response_state)').gte('created_at', since).limit(5000);
  const rows = ((data ?? []) as any[]).filter((r) => r.sla?.[0]);
  if (rows.length === 0) return <div className="card"><EmptyState icon="clock" title="No SLA data yet" body="SLA compliance appears once tickets have an SLA policy." /></div>;

  const count = (f: (r: any) => boolean) => rows.filter(f).length;
  const met = count((r) => r.sla[0].resolution_state === 'met');
  const breached = count((r) => r.sla[0].resolution_state === 'breached');
  const frMet = count((r) => r.sla[0].first_response_state === 'met');
  const frDone = count((r) => ['met', 'breached'].includes(r.sla[0].first_response_state));
  const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 1000) / 10}%` : '—');

  return (
    <>
      <div className="grid cols-kpi" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))', marginBottom: 20 }}>
        <Kpi label="SLA compliance" value={pct(met, met + breached)} />
        <Kpi label="First response met" value={pct(frMet, frDone)} />
        <Kpi label="Breached tickets" value={breached} tone={breached ? 'danger' : undefined} />
        <Kpi label="Tickets with SLA" value={rows.length} />
      </div>
      <div className="table-wrap" style={{ maxHeight: 'none' }}>
        <table>
          <thead><tr><th>Priority</th><th>Tickets</th><th>Met</th><th>Breached</th><th>Compliance</th></tr></thead>
          <tbody>
            {Object.keys(PRIORITY_MAP).map((p) => {
              const list = rows.filter((r) => r.priority === p);
              const m = list.filter((r) => r.sla[0].resolution_state === 'met').length;
              const b = list.filter((r) => r.sla[0].resolution_state === 'breached').length;
              return (
                <tr key={p}><td><PriorityBadge priority={p} /></td><td className="num">{list.length}</td><td className="num">{m}</td><td className="num">{b}</td><td className="num">{pct(m, m + b)}</td></tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="muted" style={{ marginTop: 12 }}>CSAT scores and verbatim comments appear once the CSAT survey is connected at go-live.</p>
    </>
  );
}
