import { getContext } from '@/lib/auth';
import { setThemeAction } from '../actions';
import { Avatar } from '@/components/ui';
import { cookies } from 'next/headers';

export default async function ProfilePage() {
  const ctx = (await getContext())!;
  const theme = (await cookies()).get('theme')?.value ?? 'auto';
  const roleLabel = ctx.orgRole === 'organization_admin' || ctx.orgRole === 'super_admin' ? 'Admin' : ctx.isSupervisor ? 'Supervisor' : 'Agent';
  return (
    <>
      <div className="page-head"><div><h1>Personal settings</h1><p className="muted">Your profile and preferences</p></div></div>
      <div className="grid cols-2">
        <section className="card">
          <h3>Profile</h3>
          <div className="row" style={{ marginTop: 12 }}><Avatar name={ctx.profile?.full_name} /><div><strong>{ctx.profile?.full_name ?? 'Unnamed'}</strong><div className="muted">{roleLabel}</div></div></div>
          <dl className="kv" style={{ marginTop: 16 }}>
            <dt>Work email</dt><dd>{ctx.user.email}</dd>
            <dt>Status</dt><dd>{ctx.profile?.status ?? '—'}</dd>
          </dl>
          <p className="muted" style={{ marginTop: 16 }}>Name and email are managed by your organization admin.</p>
        </section>
        <section className="card">
          <h3>Appearance</h3>
          <p className="muted" style={{ marginTop: 6 }}>Same tokens in light and dark. Auto follows your device.</p>
          <div className="row" style={{ marginTop: 12 }}>
            {(['light', 'dark', 'auto'] as const).map((t) => (
              <form key={t} action={setThemeAction}>
                <input type="hidden" name="theme" value={t} />
                <button type="submit" className={`chip${theme === t ? ' active' : ''}`}>{t[0].toUpperCase() + t.slice(1)}</button>
              </form>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
