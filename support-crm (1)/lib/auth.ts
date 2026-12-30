import { createClient } from './supabase/server';

/** Signed-in user, profile and roles. Visibility itself is enforced by RLS; these flags only control navigation. */
export async function getContext() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('id, full_name, email, status').eq('id', user.id).maybeSingle();
  const { data: member } = await supabase.from('organization_members').select('role').eq('profile_id', user.id).maybeSingle();
  const { data: roles } = await supabase.from('user_brand_roles').select('role, brand_id').eq('profile_id', user.id).eq('is_active', true);
  const orgRole = member?.role ?? null;
  const isAdmin = orgRole === 'super_admin' || orgRole === 'organization_admin';
  const isSupervisor = isAdmin || (roles ?? []).some((r) => r.role === 'brand_admin' || r.role === 'team_lead');
  return { supabase, user, profile, orgRole, isAdmin, isSupervisor, brandRoles: roles ?? [] };
}
