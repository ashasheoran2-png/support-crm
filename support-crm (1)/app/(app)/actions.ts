'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getContext } from '@/lib/auth';

async function rpc(fn: string, args: Record<string, unknown>) {
  const ctx = await getContext();
  if (!ctx) throw new Error('Not signed in');
  const { data, error } = await ctx.supabase.rpc(fn, args);
  if (error) throw new Error(error.message);
  return { data, ctx };
}

export async function updateTicketAction(formData: FormData): Promise<void> {
  const id = String(formData.get('ticket_id'));
  await rpc('update_ticket', {
    p_ticket_id: id,
    p_status: (formData.get('status') as string) || null,
    p_priority: (formData.get('priority') as string) || null,
  });
  revalidatePath(`/tickets/${id}`);
  revalidatePath('/inbox');
}

export async function assignTicketAction(formData: FormData): Promise<void> {
  const id = String(formData.get('ticket_id'));
  await rpc('assign_ticket', {
    p_ticket_id: id,
    p_team_id: (formData.get('team_id') as string) || null,
    p_assignee_id: (formData.get('assignee_id') as string) || null,
    p_reason: (formData.get('reason') as string) || null,
  });
  revalidatePath(`/tickets/${id}`);
  revalidatePath('/inbox');
}

export async function addNoteAction(formData: FormData): Promise<void> {
  const id = String(formData.get('ticket_id'));
  await rpc('add_ticket_note', { p_ticket_id: id, p_body: String(formData.get('body') ?? '') });
  revalidatePath(`/tickets/${id}`);
}

/** Queues a public reply, then sends via the dummy sender until Gmail is connected at go-live. */
export async function sendReplyAction(formData: FormData): Promise<void> {
  const id = String(formData.get('ticket_id'));
  const { data: messageId } = await rpc('queue_reply', { p_ticket_id: id, p_body: String(formData.get('body') ?? '') });
  await rpc('dummy_send_reply', { p_message_id: messageId });
  revalidatePath(`/tickets/${id}`);
  revalidatePath('/inbox');
}

/** Bulk actions from the inbox: assign to me, set status or priority. Each ticket goes through the same RPC. */
export async function bulkTicketAction(formData: FormData): Promise<void> {
  const ids = formData.getAll('ids').map(String);
  const action = String(formData.get('bulk_action'));
  const value = String(formData.get('bulk_value') ?? '');
  if (ids.length === 0) return;
  const ctx = await getContext();
  if (!ctx) throw new Error('Not signed in');
  for (const id of ids) {
    if (action === 'assign_me') await rpc('assign_ticket', { p_ticket_id: id, p_team_id: null, p_assignee_id: ctx.user.id, p_reason: 'bulk assign' });
    if (action === 'status') await rpc('update_ticket', { p_ticket_id: id, p_status: value, p_priority: null });
    if (action === 'priority') await rpc('update_ticket', { p_ticket_id: id, p_status: null, p_priority: value });
  }
  revalidatePath('/inbox');
}

export async function createTicketAction(formData: FormData): Promise<string> {
  const { data } = await rpc('create_ticket', {
    p_brand_id: String(formData.get('brand_id')),
    p_customer_id: String(formData.get('customer_id')),
    p_subject: String(formData.get('subject') ?? ''),
    p_message: String(formData.get('message') ?? ''),
    p_priority: String(formData.get('priority') ?? 'normal'),
    p_team_id: (formData.get('team_id') as string) || null,
    p_idempotency_key: crypto.randomUUID(),
  });
  revalidatePath('/inbox');
  return data as string;
}

/** Merge: the chosen primary stays open, the other tickets close and their conversations move into it. */
export async function mergeTicketsAction(formData: FormData): Promise<void> {
  const primary = String(formData.get('primary'));
  const secondary = formData.getAll('secondary').map(String).filter((id) => id && id !== primary);
  const asNotes = formData.get('as_notes') === 'yes';
  await rpc('merge_tickets', { p_primary_id: primary, p_secondary_ids: secondary, p_as_notes: asNotes });
  revalidatePath('/inbox');
  revalidatePath(`/tickets/${primary}`);
  secondary.forEach((id) => revalidatePath(`/tickets/${id}`));
  redirect(`/tickets/${primary}`);
}
