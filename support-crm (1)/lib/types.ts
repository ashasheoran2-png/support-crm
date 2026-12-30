// Domain types mirror the Supabase schema. Replace with generated types once:
//   npx supabase gen types typescript --project-id xdlqospqmycbqklgxeux > lib/database.types.ts

export type TicketStatus = 'open' | 'in_progress' | 'pending_customer' | 'pending_internal' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'normal' | 'high' | 'urgent';

export const STATUSES: TicketStatus[] = ['open', 'in_progress', 'pending_customer', 'pending_internal', 'resolved', 'closed'];
export const PRIORITIES: TicketPriority[] = ['low', 'normal', 'high', 'urgent'];

export type InboxRow = {
  id: string;
  ticket_number: number;
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  updated_at: string;
  last_activity_at: string;
  brand: { id: string; name: string } | null;
  customer: { name: string; primary_email: string | null } | null;
  assignee: { id: string; full_name: string | null } | null;
  team: { id: string; name: string } | null;
  sla: { resolution_due_at: string; resolution_state: string }[] | null;
};

export type MessageRow = {
  id: string;
  direction: 'inbound' | 'outbound' | 'internal';
  body_text: string;
  sender_email: string | null;
  send_status: 'queued' | 'sending' | 'sent' | 'failed' | null;
  provider_message_id: string | null;
  created_at: string;
};
