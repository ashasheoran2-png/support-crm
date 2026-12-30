import { Badge, StatusBadge, PriorityBadge, SlaBadge, EmptyState, Toggle } from '@/components/ui';

const SWATCH = (c: string, label: string) => (
  <div style={{ flex: 1 }}><div style={{ height: 56, borderRadius: 10, background: c, border: '1px solid var(--border)' }} /><div className="muted" style={{ marginTop: 6 }}>{label}</div></div>
);

export default function DesignSystem() {
  return (
    <>
      <div className="page-head"><div><h1>Design system</h1><p className="muted">Staze Support v1.0 · light and dark share one set of tokens</p></div></div>
      <div className="grid cols-3">
        <section className="card"><h3>Accent</h3><div className="row" style={{ marginTop: 12, flexWrap: 'nowrap' }}>{SWATCH('var(--accent)', 'Teal 600')}{SWATCH('var(--accent-hover)', 'Hover')}{SWATCH('var(--accent-tint)', 'Tint')}</div></section>
        <section className="card"><h3>Semantic</h3><div className="row" style={{ marginTop: 12 }}><Badge tone="info">Info</Badge><Badge tone="warn">Warning</Badge><Badge tone="success">Success</Badge><Badge tone="danger">Danger</Badge><Badge tone="hold">Hold</Badge><Badge tone="neutral">Neutral</Badge></div></section>
        <section className="card"><h3>Type</h3><div style={{ marginTop: 12 }}><div className="muted">Manrope 800 · Heading 1 26/32</div><h1>Heading 1</h1><h2>Heading 2</h2><h3>Heading 3</h3><p>Inter 400 · Body 14/21. Ticket subjects and conversation text.</p></div></section>
      </div>

      <div className="grid cols-2" style={{ marginTop: 20 }}>
        <section className="card">
          <h3>Buttons</h3>
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn">Primary</button><button className="btn secondary">Secondary</button><button className="btn ghost">Ghost</button><button className="btn danger">Destructive</button><button className="btn" disabled>Disabled</button>
          </div>
          <div className="row" style={{ marginTop: 12 }}><button className="btn sm">Small</button><button className="btn lg">Large primary</button></div>
        </section>
        <section className="card">
          <h3>Status, priority and SLA</h3>
          <div className="row" style={{ marginTop: 12 }}>
            <StatusBadge status="open" /><StatusBadge status="pending_customer" /><StatusBadge status="pending_internal" /><StatusBadge status="resolved" /><StatusBadge status="closed" />
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <PriorityBadge priority="urgent" /><PriorityBadge priority="high" /><PriorityBadge priority="normal" /><PriorityBadge priority="low" />
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <SlaBadge state="running" due={new Date(Date.now() + 3 * 3600e3).toISOString()} /><SlaBadge state="running" due={new Date(Date.now() + 42 * 60e3).toISOString()} /><SlaBadge state="breached" due={new Date(Date.now() - 65 * 60e3).toISOString()} /><SlaBadge state="paused" due={new Date().toISOString()} />
          </div>
        </section>
      </div>

      <div className="grid cols-2" style={{ marginTop: 20 }}>
        <section className="card">
          <h3>Form inputs</h3>
          <div className="stack" style={{ marginTop: 12 }}>
            <label className="field">Subject<input placeholder="Short summary of the issue" /></label>
            <label className="field">Email<input defaultValue="priya@example" style={{ borderColor: 'var(--danger)' }} /><span className="error" style={{ fontSize: 12 }}>Enter a valid email address.</span></label>
            <div className="row"><Toggle on /> Notify requester <Toggle on={false} /> Private</div>
          </div>
        </section>
        <section className="card">
          <h3>Feedback and states</h3>
          <div className="stack" style={{ marginTop: 12 }}>
            <div className="toast">✓ Reply sent to Priya Nair</div>
            <div className="alert danger"><span>Couldn’t load tickets.</span><a href="#">Retry</a></div>
            <EmptyState icon="inbox" title="No tickets match these filters." body="Clear filters to see more." />
          </div>
        </section>
      </div>
    </>
  );
}
