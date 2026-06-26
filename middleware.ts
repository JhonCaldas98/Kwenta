import { NextRequest, NextResponse } from 'next/server'
import { authMiddleware, redirectToLogin } from 'next-firebase-auth-edge'
import { getUserTier } from '@/lib/tier'

const PUBLIC_PATHS = ['/login', '/register', '/upgrade']

export async function middleware(request: NextRequest) {
  try {
    return await authMiddleware(request, {
      apiKey: process.env.FIREBASE_API_KEY!,
      cookieName: 'kwenta-session',
      cookieSerializeOptions: {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        maxAge: 60 * 60 * 24 * 7,
      },
      cookieSignatureKeys: [process.env.COOKIE_SECRET!],
      serviceAccount: process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY
        ? {
            projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
          }
        : undefined,
      handleValidToken: async (tokens, _headers) => {
        const { pathname } = request.nextUrl

        if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
          return NextResponse.next()
        }

        const tier = await getUserTier(tokens.decodedToken.uid, tokens.token)
        if (tier === 'free' || tier === 'gold') {
          return NextResponse.redirect(new URL('/upgrade', request.url))
        }

        return NextResponse.next()
      },
      handleInvalidToken: async (_reason) => {
        const { pathname } = request.nextUrl
        if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
          return NextResponse.next()
        }
        return redirectToLogin(request, { path: '/login' })
      },
      handleError: async (_error) => {
        return NextResponse.redirect(new URL('/login', request.url))
      },
    })
  } catch (err) {
    console.error('[middleware] error:', err)
    return NextResponse.redirect(new URL('/login', request.url))
  }
}

export const config = {
  matcher: ['/((?!_next|favicon.ico|api/).*)'],
}
