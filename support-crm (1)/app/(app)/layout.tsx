import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { getContext } from '@/lib/auth';
import { Shell } from '@/components/Shell';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const ctx = await getContext();
  if (!ctx) redirect('/login');
  return <Shell name={ctx.profile?.full_name ?? ctx.user.email}>{children}</Shell>;
}
