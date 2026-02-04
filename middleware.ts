import createMiddleware from 'next-intl/middleware'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { routing } from './src/i18n/routing'
import { getCurrentUser } from './src/lib/auth'

// Create internationalization middleware
const intlMiddleware = createMiddleware(routing)

// Authentication middleware
async function authMiddleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Define protected routes that require authentication
  const protectedRoutes = ['/admin']
  const isProtectedRoute = protectedRoutes.some(route =>
    pathname.includes(route)
  )

  // Define public routes that don't need authentication
  const publicRoutes = ['/login', '/tree', '/person']
  const isPublicRoute = publicRoutes.some(route =>
    pathname.includes(route)
  )

  // Check if user is authenticated
  const user = await getCurrentUser()
  const isAuthenticated = !!user

  // Redirect unauthenticated users from protected routes
  if (isProtectedRoute && !isAuthenticated) {
    const loginUrl = new URL('/login', request.url)
    return NextResponse.redirect(loginUrl)
  }

  // Redirect authenticated users from auth pages
  if (pathname.includes('/login') && isAuthenticated) {
    // FORCE explicit locale for now to debug 404 issue
    const dashboardUrl = new URL('/ar/admin', request.url)
    return NextResponse.redirect(dashboardUrl)
  }

  // Return null to indicate no redirect needed
  return null
}

export default async function middleware(request: NextRequest) {
  // Apply authentication middleware first
  const authResponse = await authMiddleware(request)

  // If auth middleware returns a redirect, use it
  if (authResponse && authResponse.status !== 200) {
    return authResponse
  }

  // Apply internationalization middleware
  return intlMiddleware(request)
}

export const config = {
  // Match all pathnames except for
  // - _next/static (static files)
  // - _next/image (image optimization files)
  // - favicon.ico (favicon file)
  matcher: ['/', '/(ar|en)/:path*', '/((?!_next|_vercel|.*\\..*).*)']
}