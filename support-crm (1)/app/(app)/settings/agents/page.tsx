import { getContext } from '@/lib/auth';
import { Avatar } from '@/components/ui';
import { redirect } from 'next/navigation';

export default async function AgentsPage() {
  const ctx = (await getContext())!;
  if (!ctx.isSupervisor) redirect('/settings/profile');
  const [{ data: profiles }, { data: roles }, { data: members }, { data: open }] = await Promise.all([
    ctx.supabase.from('profiles').select('id, full_name, email, status').order('full_name'),
    ctx.supabase.from('user_brand_roles').select('profile_id, role, is_active, brand:brands!user_brand_roles_brand_fk(name)'),
    ctx.supabase.from('organization_members').select('profile_id, role'),
    ctx.supabase.from('tickets').select('assignee_id').in('status', ['open', 'in_progress', 'pending_customer', 'pending_internal']),
  ]);
  const load: Record<string, number> = {};
  for (const t of (open ?? []) as any[]) if (t.assignee_id) load[t.assignee_id] = (load[t.assignee_id] ?? 0) + 1;

  return (
    <>
      <div className="page-head">
        <div><h1>Agents and groups</h1><p className="muted">{(profiles ?? []).length} people in your organization</p></div>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Agent</th><th>Org role</th><th>Brand roles</th><th>Status</th><th>Open tickets</th></tr></thead>
          <tbody>
            {(profiles ?? []).map((p: any) => {
              const org = (members ?? []).find((m: any) => m.profile_id === p.id)?.role ?? '—';
              const brandRoles = (roles ?? []).filter((r: any) => r.profile_id === p.id && r.is_active).map((r: any) => `${r.role.replace('_', ' ')} · ${r.brand?.name}`);
              return (
                <tr key={p.id}>
                  <td><span className="row" style={{ flexWrap: 'nowrap' }}><Avatar name={p.full_name} /><span><strong>{p.full_name ?? 'Unnamed'}</strong><span className="muted" style={{ display: 'block' }}>{p.email}</span></span></span></td>
                  <td>{org}</td>
                  <td>{brandRoles.length ? brandRoles.join(', ') : <span className="muted">None</span>}</td>
                  <td>{p.status}</td>
                  <td className="num">{load[p.id] ?? 0}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="muted" style={{ marginTop: 12 }}>Inviting agents and editing roles is done in Supabase Auth and the database until the invite flow is built.</p>
    </>
  );
}
