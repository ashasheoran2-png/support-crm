'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getContext } from '@/lib/auth';

export async function setThemeAction(formData: FormData): Promise<void> {
  const t = String(formData.get('theme'));
  if (!['light', 'dark', 'auto'].includes(t)) return;
  (await cookies()).set('theme', t, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
  revalidatePath('/', 'layout');
}

export async function toggleRuleAction(formData: FormData): Promise<void> {
  const ctx = await getContext();
  if (!ctx || !ctx.isSupervisor) throw new Error('Only admins and supervisors can change automations');
  const id = String(formData.get('rule_id'));
  const current = formData.get('is_active') === 'true';
  const { error } = await ctx.supabase.from('automation_rules').update({ is_active: !current }).eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/settings/automations');
}
