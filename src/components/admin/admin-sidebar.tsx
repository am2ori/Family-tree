'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
    LayoutDashboard,
    Users,
    Settings,
    Baby,
    LogOut,
    Menu,
    X,
    Shield
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTranslations } from 'next-intl'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface SidebarProps {
    locale: string
    isOpen?: boolean
    onClose?: () => void
}

export function AdminSidebar({ locale, isOpen, onClose }: SidebarProps) {
    const pathname = usePathname()
    const t = useTranslations('admin')
    const router = useRouter()

    const routes = [
        {
            label: t('dashboard'),
            icon: LayoutDashboard,
            href: `/${locale}/admin`,
            active: pathname === `/${locale}/admin`,
        },
        {
            label: t('persons'),
            icon: Users,
            href: `/${locale}/admin/persons`,
            active: pathname.startsWith(`/${locale}/admin/persons`),
        },
        {
            label: t('families'),
            icon: Baby,
            href: `/${locale}/admin/families`,
            active: pathname.startsWith(`/${locale}/admin/families`),
        },
        {
            label: t('users'),
            icon: Shield,
            href: `/${locale}/admin/users`,
            active: pathname.startsWith(`/${locale}/admin/users`),
        },
        {
            label: t('settings'),
            icon: Settings,
            href: `/${locale}/admin/settings`,
            active: pathname.startsWith(`/${locale}/admin/settings`),
        },
    ]

    const handleSignOut = async () => {
        const supabase = createClient()
        await supabase.auth.signOut()
        router.push(`/${locale}/login`)
        router.refresh()
    }

    return (
        <div
            className={cn(
                'flex flex-col h-full bg-gray-900 text-white transition-all duration-300',
                'fixed lg:static inset-y-0 z-50 w-64 lg:w-64',
                isOpen ? 'left-0' : '-left-64 lg:left-0' // RTL support might need checking
            )}
        >
            <div className="flex items-center justify-between h-16 px-6 border-b border-gray-800">
                <span className="text-xl font-bold">{t('admin_panel')}</span>
                <Button
                    variant="ghost"
                    size="icon"
                    className="lg:hidden text-gray-400 hover:text-white"
                    onClick={onClose}
                >
                    <X className="h-6 w-6" />
                </Button>
            </div>

            <div className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                {routes.map((route) => (
                    <Link
                        key={route.href}
                        href={route.href}
                        className={cn(
                            'flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors',
                            route.active
                                ? 'bg-blue-600 text-white'
                                : 'text-gray-400 hover:text-white hover:bg-gray-800'
                        )}
                    >
                        <route.icon className={cn('h-5 w-5', locale === 'ar' ? 'ml-3' : 'mr-3')} />
                        {route.label}
                    </Link>
                ))}
            </div>

            <div className="p-4 border-t border-gray-800">
                <Button
                    variant="ghost"
                    className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-gray-800"
                    onClick={handleSignOut}
                >
                    <LogOut className={cn('h-5 w-5', locale === 'ar' ? 'ml-3' : 'mr-3')} />
                    {t('sign_out')}
                </Button>
            </div>
        </div>
    )
}
