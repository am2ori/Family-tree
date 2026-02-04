import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AdminShell } from '@/components/admin/admin-shell'

interface AdminLayoutProps {
  children: React.ReactNode
  params: Promise<{
    locale: string
  }>
}

export default async function AdminLayout({
  children,
  params
}: AdminLayoutProps) {
  const { locale } = await params
  const supabase = await createClient()

  // Check authentication
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    redirect(`/${locale}/login`)
  }

  // TODO: Add Role Check (Super Admin / Admin) here once app_users table is fully populated and linked

  return (
    <AdminShell locale={locale} user={user}>
      {children}
    </AdminShell>
  )
}