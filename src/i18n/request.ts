import { getRequestConfig } from 'next-intl/server'
import { routing } from './routing'

export default getRequestConfig(async ({ requestLocale }) => {
  // Get the locale from the request - this is now async in Next.js 15+
  let locale = await requestLocale

  // Fallback to default locale if not found or invalid
  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale
  }

  return {
    locale,
    // Load messages for the locale
    messages: (await import(`../messages/${locale}.json`)).default,

    // Timezone for Saudi Arabia
    timeZone: 'Asia/Riyadh',

    // Enable internationalized formatting
    formats: {
      dateTime: {
        short: {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        }
      }
    }
  }
})