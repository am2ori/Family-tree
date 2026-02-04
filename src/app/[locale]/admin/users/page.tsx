import { createClient } from '@/lib/supabase/server'
import { getTranslations } from 'next-intl/server'
import { redirect } from 'next/navigation'
import { ShieldAlert, User, Shield } from 'lucide-react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AddUserDialog } from '@/components/admin/add-user-dialog'

interface UsersPageProps {
    params: Promise<{
        locale: string
    }>
}

export default async function UsersPage({ params }: UsersPageProps) {
    const { locale } = await params
    const t = await getTranslations('users')
    const supabase = await createClient()

    // 1. Verify Authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect(`/${locale}/login`)

    // 2. Verify Super Admin Access (Using RPC Bypass)
    // We try RPC first (most robust), then fallback to direct select, then email failsafe
    let role = null;

    // Strategy A: RPC Function (Best for caching issues)
    const { data: rpcRole, error: rpcError } = await supabase.rpc('get_my_role')
    if (rpcRole) {
        role = rpcRole
    } else {
        // Strategy B: Direct Select (Fallback)
        const { data: profile } = await supabase
            .from('app_users')
            .select('role')
            .eq('id', user.id)
            .single()
        role = profile?.role
    }

    // Strategy C: Failsafe for hardcoded Super Admin
    if (!role && user.email === 'admin@admin.com') {
        role = 'super_admin'
    }

    if (role !== 'super_admin') {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 space-y-6 max-w-2xl mx-auto">
                <ShieldAlert className="h-20 w-20 text-red-500" />
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold text-gray-900">Access Denied</h1>
                    <p className="text-gray-500 text-lg">You do not have permission to manage users.</p>
                </div>
            </div>
        )
    }

    // 3. Fetch All Users via RPC (Bypasses PostgREST cache issue)
    const { data: usersJson, error: usersError } = await supabase.rpc('get_all_users')

    // Parse the JSON response
    const users = usersJson ? (Array.isArray(usersJson) ? usersJson : []) : []

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">{t('title')}</h1>
                    <p className="text-gray-500">{t('user_details')}</p>
                </div>

                {/* Add User Dialog Component */}
                <AddUserDialog locale={locale} />
            </div>

            {usersError ? (
                <div className="bg-red-50 border border-red-200 p-4 rounded-lg text-red-700">
                    <h3 className="font-bold">Error Loading Users</h3>
                    <p>{usersError.message}</p>
                    <p className="text-sm mt-2">Try refreshing. If persistent, check 'app_users' permissions.</p>
                </div>
            ) : (
                <div className="border rounded-lg bg-white shadow-sm">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[300px]">{t('user_details')}</TableHead>
                                <TableHead>{t('select_role')}</TableHead>
                                <TableHead>{t('add_user')}</TableHead>
                                <TableHead className="text-right">{t('edit_user')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users?.map((userData) => (
                                <TableRow key={userData.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                                {userData.full_name?.[0]?.toUpperCase() || 'U'}
                                            </div>
                                            <div>
                                                <div className="font-medium">{userData.full_name}</div>
                                                <div className="text-xs text-gray-500">{userData.email}</div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={userData.role === 'super_admin' ? 'destructive' : 'secondary'}
                                            className="capitalize"
                                        >
                                            {userData.role === 'super_admin' ? <Shield className="w-3 h-3 mr-1" /> : <User className="w-3 h-3 mr-1" />}
                                            {t(userData.role as any || userData.role)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm">
                                            {userData.phone ? (
                                                <span className="text-gray-600">{userData.phone}</span>
                                            ) : (
                                                <span className="text-gray-400 italic">-</span>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" disabled={userData.role === 'super_admin'}>
                                            {t('edit_user')}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}
        </div>
    )
}