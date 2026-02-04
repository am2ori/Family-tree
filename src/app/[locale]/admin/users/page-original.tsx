import { createClient } from '@/lib/supabase/server'
import { getTranslations } from 'next-intl/server'
import { redirect } from 'next/navigation'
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
import { UserPlus, Shield, User, ShieldAlert } from 'lucide-react'
import { AddUserDialog } from '@/components/admin/add-user-dialog'

// Type definition to fix TypeScript errors
interface UserData {
    id: string
    family_id: string
    role: 'super_admin' | 'admin' | 'user'
    full_name: string
    phone?: string
    email?: string
    created_at: string
    updated_at: string
}

interface UsersPageProps {
    params: Promise<{
        locale: string
    }>
}

export default async function UsersPage({ params }: UsersPageProps) {
    const { locale } = await params
    const t = await getTranslations('users')
    const supabase = await createClient()

    // 1. Verify Super Admin Access
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect(`/${locale}/login`)

    // Fetch current user's role - Try v2 table first, then fallback to original
    let { data: currentUserProfile, error: profileError } = await supabase
        .from('app_users_v2')
        .select('role')
        .eq('id', user.id)
        .single<{ role: string }>()

    // Fallback to original table if v2 doesn't work
    if (profileError) {
        const fallback = await supabase
            .from('app_users')
            .select('role')
            .eq('id', user.id)
            .single<{ role: string }>()
        currentUserProfile = fallback.data
        profileError = fallback.error
    }

    console.log('--- DEBUG START ---')
    console.log('User ID:', user.id)
    console.log('Profile Data:', currentUserProfile)
    console.log('Profile Error:', profileError)
    console.log('--- DEBUG END ---')

    // Strict RBAC: Only super_admin can see this page
    if (currentUserProfile?.role !== 'super_admin') {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 space-y-6 max-w-2xl mx-auto">
                <ShieldAlert className="h-20 w-20 text-red-500" />

                <div className="space-y-2">
                    <h1 className="text-3xl font-bold text-gray-900">Access Denied</h1>
                    <p className="text-gray-500 text-lg">You do not have permission to manage users.</p>
                </div>

                <div className="bg-slate-950 text-slate-50 p-6 rounded-lg text-left font-mono text-sm w-full overflow-x-auto shadow-lg dir-ltr">
                    <div className="border-b border-slate-800 pb-2 mb-4 font-bold text-red-400">
                        DEBUG INFORMATION
                    </div>

                    <div className="grid gap-2">
                        <div>
                            <span className="text-blue-400">User ID:</span>
                            <span className="ml-2">{user.id}</span>
                        </div>
                        <div>
                            <span className="text-blue-400">Email:</span>
                            <span className="ml-2">{user.email}</span>
                        </div>
                        <div>
                            <span className="text-blue-400">Role Expected:</span>
                            <span className="ml-2 text-green-400">'super_admin'</span>
                        </div>
                        <div>
                            <span className="text-blue-400">Use Role Found:</span>
                            <span className="ml-2 text-yellow-400">
                                {currentUserProfile?.role ? `'${currentUserProfile.role}'` : 'NULL (No record found)'}
                            </span>
                        </div>

                        {profileError && (
                            <div className="mt-4 border-t border-slate-800 pt-4">
                                <span className="text-red-500 font-bold block mb-1">DB Error Detected:</span>
                                <pre className="whitespace-pre-wrap text-red-300">
                                    {JSON.stringify(profileError, null, 2)}
                                </pre>
                            </div>
                        )}

                        <div className="mt-4 pt-4 border-t border-slate-800 text-gray-500 text-xs">
                            If 'Role Found' is NULL or Error says "Could not find table",
                            please run the "fix_admin_and_schema.sql" again in Supabase SQL Editor.
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    // 2. Fetch All Users - Try v2 table first, then fallback
    let users: UserData[] = []
    let error: any = null

    const v2Result = await supabase
        .from('app_users_v2')
        .select('*')
        .order('created_at', { ascending: false })

    if (v2Result.error) {
        // Fallback to original table if v2 doesn't work
        const fallback = await supabase
            .from('app_users')
            .select('*')
            .order('created_at', { ascending: false })
        users = fallback.data as UserData[] || []
        error = fallback.error
    } else {
        users = v2Result.data as UserData[] || []
        error = v2Result.error
    }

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

            <div className="border rounded-lg bg-white shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[300px]">{t('user_details')}</TableHead>
                            <TableHead>{t('select_role')}</TableHead>
                            <TableHead>{t('add_user')}</TableHead> {/* Using as "Contact" header */}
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
                                        {t(userData.role as any)}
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
        </div>
    )
}
