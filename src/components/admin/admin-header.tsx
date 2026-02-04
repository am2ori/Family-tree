'use client'

import { Menu, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useTranslations } from 'next-intl'

interface HeaderProps {
    onMenuClick: () => void
    userName?: string | null
}

export function AdminHeader({ onMenuClick, userName }: HeaderProps) {
    const t = useTranslations('admin')

    return (
        <header className="flex items-center justify-between h-16 px-6 bg-white border-b shadow-sm">
            <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={onMenuClick}
            >
                <Menu className="h-6 w-6" />
            </Button>

            <div className="flex items-center gap-4 mr-auto">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild suppressHydrationWarning>
                        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                            <Avatar>
                                <AvatarFallback className="bg-blue-100 text-blue-700">
                                    {userName ? userName[0].toUpperCase() : <User className="h-5 w-5" />}
                                </AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuLabel>{t('my_account')}</DropdownMenuLabel>
                        {userName && (
                            <p className="px-2 text-xs text-gray-500 truncate mb-2">{userName}</p>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                            {t('profile')}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                            {t('sign_out')}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    )
}
