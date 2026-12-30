import { getContext } from '@/lib/auth';
import { PriorityBadge, EmptyState } from '@/components/ui';

export default async function SlaSettings() {
  const ctx = (await getContext())!;
  const [{ data: policies }, { data: hours }, { data: holidays }] = await Promise.all([
    ctx.supabase.from('sla_policies').select('priority, first_response_target_minutes, resolution_target_minutes, calendar_mode, pause_on_pending_customer, pause_on_pending_internal, warning_threshold_pct, brand:brands!sla_policies_brand_fk(name)').order('priority'),
    ctx.supabase.from('business_hours').select('weekday, opens_at, closes_at, brand:brands!business_hours_brand_fk(name)').order('weekday'),
    ctx.supabase.from('business_holidays').select('holiday_date, label, brand:brands!business_holidays_brand_fk(name)').order('holiday_date'),
  ]);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const fmt = (m: number) => (m >= 60 ? `${m / 60} h` : `${m} min`);
  const byBrand = (rows: any[]) => rows.reduce<Record<string, any[]>>((acc, r) => { (acc[r.brand?.name ?? '—'] ??= []).push(r); return acc; }, {});
  const pol = byBrand(policies ?? []);

  return (
    <>
      <div className="page-head"><div><h1>SLA and business hours</h1><p className="muted">Response and resolution targets, and when the clock runs. Read-only until the editor is built.</p></div></div>
      {Object.keys(pol).length === 0 ? (
        <div className="card"><EmptyState icon="clock" title="No SLA policies yet" body="Policies are created per brand and priority." /></div>
      ) : Object.entries(pol).map(([brand, list]) => (
        <section key={brand} className="card" style={{ marginBottom: 20 }}>
          <h3>{brand}</h3>
          <div className="table-wrap" style={{ maxHeight: 'none', marginTop: 12 }}>
            <table>
              <thead><tr><th>Priority</th><th>First response</th><th>Resolution</th><th>Clock</th><th>Pauses on</th><th>Warn at</th></tr></thead>
              <tbody>
                {(list as any[]).map((p, i) => (
                  <tr key={i}>
                    <td><PriorityBadge priority={p.priority} /></td>
                    <td className="num">{fmt(p.first_response_target_minutes)}</td>
                    <td className="num">{fmt(p.resolution_target_minutes)}</td>
                    <td>{p.calendar_mode === 'calendar' ? 'Calendar time' : 'Business hours'}</td>
                    <td>{[p.pause_on_pending_customer && 'Pending', p.pause_on_pending_internal && 'On hold'].filter(Boolean).join(', ') || 'Nothing'}</td>
                    <td className="num">{p.warning_threshold_pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      <div className="grid cols-2">
        <section className="card">
          <h3>Business hours</h3>
          <div className="stack" style={{ marginTop: 12 }}>
            {Object.entries(byBrand(hours ?? [])).map(([brand, rows]) => (
              <div key={brand}><strong>{brand}</strong>
                <div className="muted">{(rows as any[]).map((r) => `${days[r.weekday]} ${String(r.opens_at).slice(0, 5)}–${String(r.closes_at).slice(0, 5)}`).join(' · ')}</div>
              </div>
            ))}
            {(hours ?? []).length === 0 && <p className="muted">No business hours set.</p>}
          </div>
        </section>
        <section className="card">
          <h3>Holidays</h3>
          <div className="stack" style={{ marginTop: 12 }}>
            {(holidays ?? []).map((h: any, i) => <div key={i} className="row spread"><span>{h.label}</span><span className="muted">{h.brand?.name} · {h.holiday_date}</span></div>)}
            {(holidays ?? []).length === 0 && <p className="muted">No holidays set.</p>}
          </div>
        </section>
      </div>
    </>
  );
}
