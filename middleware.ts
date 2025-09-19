import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"
import { logSecurityEvent } from "@/lib/utils/logger"

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl
    const token = req.nextauth.token

    // If user is logged in and tries to access auth pages, redirect based on role
    if (token && (pathname.startsWith('/login') || pathname.startsWith('/register'))) {
      if (token.role === 'ADMIN') {
        return NextResponse.redirect(new URL('/admin/quotes', req.url))
      } else {
        return NextResponse.redirect(new URL('/quotes', req.url))
      }
    }

    // Admin-only routes
    if (pathname.startsWith('/admin')) {
      if (!token) {
        // Log unauthorized access attempt
        logSecurityEvent('unauthorized_admin_access', {
          path: pathname,
          ip: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip'),
        })
        return NextResponse.redirect(new URL('/login', req.url))
      }
      if (token.role !== 'ADMIN') {
        // Log unauthorized admin access by regular user
        logSecurityEvent('unauthorized_admin_access', {
          path: pathname,
          userId: token.sub,
          userRole: token.role,
          ip: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip'),
        })
        return NextResponse.redirect(new URL('/quotes', req.url))
      }
    }

    // Protected user routes
    if (pathname.startsWith('/quotes') && !pathname.startsWith('/admin')) {
      if (!token) {
        return NextResponse.redirect(new URL('/login', req.url))
      }
      // If admin tries to access user quotes, redirect to admin
      if (token.role === 'ADMIN') {
        return NextResponse.redirect(new URL('/admin/quotes', req.url))
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl
        
        // Allow access to public routes
        if (pathname === '/' || pathname.startsWith('/api/auth') || pathname === '/api/health') {
          return true
        }

        // For protected routes, check if user is authenticated
        if (pathname.startsWith('/quotes') || pathname.startsWith('/admin')) {
          return !!token
        }

        // Allow access to auth pages for non-authenticated users
        if (pathname.startsWith('/login') || pathname.startsWith('/register')) {
          return true
        }

        return true
      },
    },
  }
)

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
