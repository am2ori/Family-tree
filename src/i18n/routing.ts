import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  // List of all locales supported
  locales: ['ar', 'en'],
  
  // Default locale (Arabic)
  defaultLocale: 'ar',
  
  // Path strategy
  localePrefix: 'as-needed'
})