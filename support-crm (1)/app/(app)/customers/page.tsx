import Link from 'next/link';
import { getContext } from '@/lib/auth';
import { EmptyState, Avatar } from '@/components/ui';

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams;
  const ctx = (await getContext())!;
  let query = ctx.supabase.from('customers').select('id, name, primary_email, phone, created_at, tickets(id)').order('name').limit(200);
  if (q) query = query.or(`name.ilike.%${q}%,primary_email.ilike.%${q}%`);
  const { data } = await query;
  const rows = (data ?? []) as any[];

  return (
    <>
      <div className="page-head">
        <div><h1>Customers</h1><p className="muted">{rows.length} customers</p></div>
      </div>
      <form className="row" method="get" style={{ marginBottom: 12 }}>
        <input name="q" defaultValue={q} placeholder="Search by name or email" style={{ maxWidth: 320 }} />
        <button className="btn secondary" type="submit">Search</button>
      </form>
      {rows.length === 0 ? (
        <div className="card"><EmptyState icon="people" title="No customers yet" body="Customers are created when a ticket is logged or an email arrives." /></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Tickets</th><th>Customer since</th></tr></thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td><Link href={`/customers/${c.id}`} className="row" style={{ flexWrap: 'nowrap' }}><Avatar name={c.name} /><strong>{c.name}</strong></Link></td>
                  <td>{c.primary_email ?? '—'}</td>
                  <td>{c.phone ?? '—'}</td>
                  <td className="num">{c.tickets?.length ?? 0}</td>
                  <td className="muted">{new Date(c.created_at).toLocaleDateString('en-GB')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
