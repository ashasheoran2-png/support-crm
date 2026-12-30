import { getContext } from '@/lib/auth';
import { Avatar, EmptyState } from '@/components/ui';

export default async function AgentReport() {
  const ctx = (await getContext())!;
  const since = new Date(Date.now() - 30 * 86400000).toISOString();
  const [{ data: tickets }, { data: profiles }] = await Promise.all([
    ctx.supabase.from('tickets').select('assignee_id, status, created_at, first_response_at, resolved_at, sla:ticket_sla_tracking(resolution_state)').gte('created_at', since).not('assignee_id', 'is', null).limit(5000),
    ctx.supabase.from('profiles').select('id, full_name').order('full_name'),
  ]);
  const names = Object.fromEntries((profiles ?? []).map((p: any) => [p.id, p.full_name ?? 'Unnamed']));
  const groups: Record<string, any[]> = {};
  for (const t of (tickets ?? []) as any[]) (groups[t.assignee_id] ??= []).push(t);

  const rows = Object.entries(groups).map(([id, list]) => {
    const resolved = list.filter((t) => t.resolved_at || ['resolved', 'closed'].includes(t.status));
    const met = list.filter((t) => t.sla?.[0]?.resolution_state === 'met').length;
    const br = list.filter((t) => t.sla?.[0]?.resolution_state === 'breached').length;
    const frs = list.filter((t) => t.first_response_at).map((t) => (new Date(t.first_response_at).getTime() - new Date(t.created_at).getTime()) / 3600000);
    return {
      id, name: names[id] ?? 'Unknown', resolved: resolved.length, open: list.length - resolved.length,
      frs: frs.length ? (frs.reduce((a, b) => a + b, 0) / frs.length).toFixed(1) : '—',
      sla: met + br ? `${Math.round((met / (met + br)) * 100)}%` : '—',
    };
  }).sort((a, b) => b.resolved - a.resolved);

  if (rows.length === 0) return <div className="card"><EmptyState icon="people" title="No assigned tickets in the last 30 days" body="Agent performance appears once tickets are assigned." /></div>;

  return (
    <>
      <div className="table-wrap" style={{ maxHeight: 'none', marginBottom: 20 }}>
        <table>
          <thead><tr><th>#</th><th>Agent</th><th>Resolved</th><th>Open</th><th>First response (avg)</th><th>SLA met</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id}>
                <td className="num">{i + 1}</td>
                <td><span className="row" style={{ flexWrap: 'nowrap' }}><Avatar name={r.name} />{r.name}</span></td>
                <td className="num">{r.resolved}</td>
                <td className="num">{r.open}</td>
                <td className="num">{r.frs === '—' ? '—' : `${r.frs}h`}</td>
                <td className="num">{r.sla}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">Live workload and CSAT appear once the CSAT survey and capacity limits are connected.</p>
    </>
  );
}
