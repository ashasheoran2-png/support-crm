import { getContext } from '@/lib/auth';
import { Toggle, EmptyState } from '@/components/ui';
import { toggleRuleAction } from '../actions';

export default async function AutomationsPage() {
  const ctx = (await getContext())!;
  const { data } = await ctx.supabase.from('automation_rules')
    .select('id, name, trigger_event, priority, conditions, actions, is_active, brand:brands!automation_rules_brand_fk(name)')
    .order('priority');
  const rules = (data ?? []) as any[];

  return (
    <>
      <div className="page-head"><div><h1>Automations</h1><p className="muted">Rules that act on tickets automatically. Runs in priority order.</p></div></div>
      {rules.length === 0 ? (
        <div className="card"><EmptyState icon="sliders" title="No automation rules yet" body="Rules are added in the database for now. Each rule has a trigger, conditions and actions." /></div>
      ) : (
        <div className="stack">
          {rules.map((r) => (
            <div key={r.id} className="card row spread">
              <div style={{ minWidth: 0 }}>
                <strong>{r.name}</strong>
                <div className="muted">{r.brand?.name} · trigger: {r.trigger_event.replaceAll('_', ' ')} · priority {r.priority}</div>
                <div className="muted">If {Object.keys(r.conditions).length ? JSON.stringify(r.conditions) : 'always'} → {(r.actions as any[]).map((a) => a.type).join(', ')}</div>
              </div>
              <form action={toggleRuleAction}>
                <input type="hidden" name="rule_id" value={r.id} />
                <input type="hidden" name="is_active" value={String(r.is_active)} />
                <button type="submit" className="btn ghost" aria-label={r.is_active ? 'Disable rule' : 'Enable rule'} style={{ padding: 0 }}>
                  <Toggle on={r.is_active} />
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
