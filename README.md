[README.md](https://github.com/user-attachments/files/37007725/README.md)
# Staze Support desk (Next.js + Supabase)

Agent, admin and analytics portals built from the "Staze Support — Design system v1.0" PDF. The customer help-desk portal (home, knowledge base, my tickets, submit ticket, feedback, profile) is out of scope here.

Backend: Supabase project `xdlqospqmycbqklgxeux` (dev). Every write goes through a validated Postgres function, and every read is limited by RLS.

## Setup
1. `cp .env.example .env.local` and add the publishable key (Supabase > Project Settings > API).
2. `npm install`
3. Optional, for typed queries: `npx supabase gen types typescript --project-id xdlqospqmycbqklgxeux > lib/database.types.ts`
4. `npm run typecheck` then `npm run dev` and open http://localhost:3000.

Sign-in needs an auth user, a `profiles` row (status `active`) and an `organization_members` row. Until invites are built, create these in Supabase.

## Screens (design PDF → route)
| PDF screen | Route | Status |
|---|---|---|
| Agent home (KPIs, priority queue, team activity) | `/dashboard` | Live data |
| Inbox: saved views, filters, bulk select, table | `/inbox` | Live data, bulk assign/status/priority |
| Ticket workspace: queue, conversation, reply / private note / canned, properties, SLA | `/tickets/[id]` | Live data. Merge and split are shown disabled |
| New ticket | `/tickets/new` | Live (create_ticket) |
| Customers and customer profile | `/customers`, `/customers/[id]` | Live. Orders, wallet and notes need integrations |
| Notifications | `/notifications` | Live, from ticket events |
| Reports: overview, agents, SLA and CSAT | `/reports`, `/reports/agents`, `/reports/sla` | Live. CSAT and capacity not yet |
| Knowledge base, report builder | — | Tabs shown, not built |
| Settings: profile and theme, agents, automations (toggle), SLA and business hours | `/settings/*` | Live. Editing SLA and invites not built |
| Email and channels | `/settings/channels` | Placeholder until go-live |
| Design system | `/design` | Tokens and components from the PDF |

Light and dark themes use the same tokens. Choose the theme in Settings > Profile.

## Known gaps
- Merge and split tickets need their RPCs.
- AI suggested replies and the canned-response library live in code (`lib/canned.ts`). AI is not connected.
- Email forwarding and the Gmail connection wait for go-live, as decided. Replies use the dummy sender.
- Only the 5 seeded sample tickets exist. The PDF's larger sample set has not been loaded.
- Admin editing of SLA, business hours, channels and fields is not built.
- Not yet compiled or run in this environment. Run `npm run typecheck` first.

## Security
- Only the publishable key reaches the browser. The service-role key is not referenced.
- Form actions throw on error, so database messages surface in the error boundary.
