import createNextIntlPlugin from 'next-intl/plugin'
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const nextConfig: NextConfig = {
  experimental: {
    // Enable React Server Components
    serverComponentsExternalPackages: ['@supabase/supabase-js'],
  },
  images: {
    domains: ['dekmjvllhhmneozocsgl.supabase.co'],
    formats: ['image/webp', 'image/avif'],
  },
  // Suppress TypeScript errors for i18n
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default withNextIntl(nextConfig);