'use client';

import { useState } from 'react';
import { sendReplyAction, addNoteAction } from '@/app/(app)/actions';
import { CANNED } from '@/lib/canned';

export function Composer({ ticketId, customerEmail }: { ticketId: string; customerEmail: string }) {
  const [tab, setTab] = useState<'reply' | 'note'>('reply');
  const [body, setBody] = useState('');
  const [showCanned, setShowCanned] = useState(false);

  function pickCanned(text: string) {
    setBody((b) => (b ? `${b}\n${text}` : text));
    setShowCanned(false);
  }

  return (
    <div className="composer">
      <div className="tabs" style={{ marginBottom: 12 }} role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'reply'} onClick={() => setTab('reply')} className="btn ghost sm" style={{ borderBottom: tab === 'reply' ? '2px solid var(--accent)' : '2px solid transparent', borderRadius: 0, color: tab === 'reply' ? 'var(--accent)' : undefined }}>Reply</button>
        <button type="button" role="tab" aria-selected={tab === 'note'} onClick={() => setTab('note')} className="btn ghost sm" style={{ borderBottom: tab === 'note' ? '2px solid var(--warn)' : '2px solid transparent', borderRadius: 0 }}>Private note</button>
        <button type="button" disabled className="btn ghost sm" title="Forwarding is enabled at go-live">Forward</button>
      </div>

      {tab === 'reply' ? (
        <form action={sendReplyAction} className="stack">
          <input type="hidden" name="ticket_id" value={ticketId} />
          <div className="muted">To: {customerEmail || 'no email on file'} · sent to the customer</div>
          <textarea name="body" rows={5} required value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a reply to the customer…" />
          <div className="row spread">
            <div className="row">
              <button type="button" className="btn secondary sm" onClick={() => setShowCanned((v) => !v)}>⚡ Canned</button>
              <button type="button" className="btn ghost sm" disabled title="Attachments are enabled with the mailbox connection">📎 Attach</button>
            </div>
            <button type="submit" className="btn" disabled={!body.trim()}>Send reply</button>
          </div>
          {showCanned && (
            <div className="card" style={{ padding: 8 }}>
              {CANNED.map((c) => (
                <button key={c.shortcut} type="button" className="btn ghost" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={() => pickCanned(c.body)}>
                  <code>{c.shortcut}</code> {c.title}
                </button>
              ))}
            </div>
          )}
        </form>
      ) : (
        <form action={addNoteAction} className="stack">
          <input type="hidden" name="ticket_id" value={ticketId} />
          <div className="muted">Private note · never sent to the customer</div>
          <textarea name="body" rows={4} required value={body} onChange={(e) => setBody(e.target.value)} placeholder="Add an internal note for your team…" />
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button type="submit" className="btn secondary" disabled={!body.trim()}>Add note</button>
          </div>
        </form>
      )}
    </div>
  );
}
