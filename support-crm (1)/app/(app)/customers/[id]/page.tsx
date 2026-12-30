import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getContext } from '@/lib/auth';
import { Avatar, StatusBadge, PriorityBadge, EmptyState, Kpi } from '@/components/ui';

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = (await getContext())!;
  const s = ctx.supabase;
  const { data: c } = await s.from('customers').select('id, name, primary_email, phone, external_ref, created_at').eq('id', id).maybeSingle();
  if (!c) notFound();
  const { data: tickets } = await s.from('tickets').select('id, ticket_number, subject, status, priority, updated_at, brand:brands!tickets_brand_fk(name)').eq('customer_id', id).order('updated_at', { ascending: false });
  const list = (tickets ?? []) as any[];
  const openCount = list.filter((t) => !['resolved', 'closed'].includes(t.status)).length;

  return (
    <>
      <div className="muted" style={{ marginBottom: 8 }}><Link href="/customers">Customers</Link> › {c.name}</div>
      <div className="page-head">
        <div className="row"><Avatar name={c.name} /><div><h1>{c.name}</h1><span className="muted">Customer since {new Date(c.created_at).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</span></div></div>
        <Link className="btn" href={`/tickets/new?customer=${c.id}`}>New ticket</Link>
      </div>
      <div className="grid cols-kpi" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))', marginBottom: 20 }}>
        <Kpi label="Tickets" value={list.length} />
        <Kpi label="Open" value={openCount} />
        <Kpi label="Brands" value={new Set(list.map((t) => t.brand?.name)).size} />
      </div>
      <div className="grid cols-2">
        <section className="card">
          <h3 style={{ marginBottom: 12 }}>Tickets</h3>
          {list.length === 0 ? <EmptyState title="No tickets yet" body="This customer has no tickets you can see." /> : (
            <div className="table-wrap" style={{ maxHeight: 'none' }}>
              <table>
                <thead><tr><th>ID</th><th>Subject</th><th>Status</th><th>Priority</th></tr></thead>
                <tbody>
                  {list.map((t) => (
                    <tr key={t.id}><td className="num">#{t.ticket_number}</td><td className="subject"><Link href={`/tickets/${t.id}`}>{t.subject}</Link><span className="muted">{t.brand?.name}</span></td><td><StatusBadge status={t.status} /></td><td><PriorityBadge priority={t.priority} /></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <aside className="card">
          <h3>Details</h3>
          <dl className="kv" style={{ marginTop: 12 }}>
            <dt>Email</dt><dd>{c.primary_email ?? '—'}</dd>
            <dt>Phone</dt><dd>{c.phone ?? '—'}</dd>
            <dt>External ref</dt><dd>{c.external_ref ?? '—'}</dd>
          </dl>
          <p className="muted" style={{ marginTop: 16 }}>Orders, cashback balance and customer notes need the order and wallet integrations, which are not connected yet.</p>
        </aside>
      </div>
    </>
  );
}
