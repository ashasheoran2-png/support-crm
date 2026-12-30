'use client';

import { useState } from 'react';
import { mergeTicketsAction } from '@/app/(app)/actions';
import { StatusBadge } from './ui';

export type MergeCandidate = { id: string; ticket_number: number; subject: string; status: string; created_at: string };

const overlay = { position: 'fixed' as const, inset: 0, background: 'rgba(15,26,36,.44)', display: 'grid', placeItems: 'center', zIndex: 50, padding: 16 };

export function MergeDialog({ current, candidates }: { current: MergeCandidate; candidates: MergeCandidate[] }) {
  const [open, setOpen] = useState(false);
  const all = [current, ...candidates];
  const disabled = candidates.length === 0;

  return (
    <>
      <button
        type="button"
        className="btn secondary"
        onClick={() => setOpen(true)}
        disabled={disabled}
        title={disabled ? 'No other open tickets for this customer and brand' : 'Merge tickets'}
      >
        ⤷ Merge
      </button>

      {open && (
        <div style={overlay} onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <form role="dialog" aria-modal="true" aria-labelledby="merge-title" action={mergeTicketsAction} className="card" style={{ width: 540, maxWidth: '100%', borderRadius: 18, boxShadow: 'var(--shadow-lg)' }}>
            <div className="row spread" style={{ marginBottom: 8 }}>
              <h2 id="merge-title">Merge tickets</h2>
              <button type="button" className="btn ghost sm" onClick={() => setOpen(false)} aria-label="Close">✕</button>
            </div>
            <p className="muted" style={{ marginBottom: 16 }}>Choose the ticket that stays open. Others are closed and their conversations move into it.</p>

            <h3 style={{ marginBottom: 8 }}>Primary ticket</h3>
            <div className="stack" style={{ gap: 8, marginBottom: 16 }}>
              {all.map((t) => (
                <label key={t.id} className="row" style={{ padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 10, flexWrap: 'nowrap' }}>
                  <input type="radio" name="primary" value={t.id} defaultChecked={t.id === current.id} style={{ width: 16, minHeight: 16 }} />
                  <span style={{ flex: 1, minWidth: 0 }}><strong>#{t.ticket_number}</strong> {t.subject}<span className="muted" style={{ display: 'block' }}>Created {new Date(t.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</span></span>
                  <StatusBadge status={t.status} />
                </label>
              ))}
            </div>

            <h3 style={{ marginBottom: 8 }}>Merge in</h3>
            <div className="stack" style={{ gap: 8, marginBottom: 16 }}>
              {all.map((t) => (
                <label key={`m-${t.id}`} className="row" style={{ flexWrap: 'nowrap' }}>
                  <input type="checkbox" name="secondary" value={t.id} defaultChecked={t.id !== current.id} style={{ width: 16, minHeight: 16 }} />
                  <span>#{t.ticket_number} {t.subject}</span>
                </label>
              ))}
              <span className="muted">The primary ticket is skipped if it is also ticked.</span>
            </div>

            <label className="row" style={{ marginBottom: 16, flexWrap: 'nowrap' }}>
              <input type="checkbox" name="as_notes" value="yes" defaultChecked style={{ width: 16, minHeight: 16 }} />
              <span>Add the merged messages as private notes</span>
            </label>

            <div className="alert warn" style={{ marginBottom: 16 }}>Requesters are not emailed about the merge yet. Notifications arrive with the email connection at go-live.</div>

            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn secondary" onClick={() => setOpen(false)}>Cancel</button>
              <button type="submit" className="btn">Merge tickets</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
