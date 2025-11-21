import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
    // admin routes
    if (request.nextUrl.pathname.startsWith('/admin')) {
        const token = request.cookies.get('access_token')?.value

        if (!token) {
            return NextResponse.redirect(new URL('/', request.url))
        }

        try {
            // Decode JWT payload
            // manual decoding to avoid external dependencies in Edge Runtime
            const base64Url = token.split('.')[1]
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
            const jsonPayload = atob(base64)
            const payload = JSON.parse(jsonPayload)

            // Check for admin role
            if (payload.role !== 'admin') {
                return NextResponse.redirect(new URL('/', request.url))
            }
        } catch (error) {
            // If decoding fails, redirect to home
            return NextResponse.redirect(new URL('/', request.url))
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: '/admin/:path*',
}
