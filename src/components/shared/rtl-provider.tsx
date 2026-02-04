'use client'

import { useEffect } from 'react'
import { useLocale } from 'next-intl'

interface RTLProviderProps {
    children: React.ReactNode
}

export function RTLProvider({ children }: RTLProviderProps) {
    const locale = useLocale()

    useEffect(() => {
        // Set document direction based on locale
        document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
        document.documentElement.lang = locale

        // Add RTL class for CSS targeting
        document.documentElement.className = locale === 'ar'
            ? 'rtl'
            : document.documentElement.className.replace(/\brtl\b/g, '')
    }, [locale])

    return <>{children}</>
}
