import { NextRequest, NextResponse } from 'next/server'
import { authMiddleware, redirectToLogin } from 'next-firebase-auth-edge'
import { getUserTier } from '@/lib/tier'

const PUBLIC_PATHS = ['/login', '/register', '/upgrade']

export async function middleware(request: NextRequest) {
  return authMiddleware(request, {
    loginPath: '/api/login',
    logoutPath: '/api/logout',
    apiKey: process.env.FIREBASE_API_KEY!,
    cookieName: 'kwenta-session',
    cookieSerializeOptions: {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      maxAge: 60 * 60 * 24 * 7, // 7 días
    },
    cookieSignatureKeys: [(() => {
      const cookieSecret = process.env.COOKIE_SECRET
      if (!cookieSecret) throw new Error('COOKIE_SECRET env var is required')
      return cookieSecret
    })()],
    serviceAccount: undefined,
    handleValidToken: async (tokens, _headers) => {
      const { pathname } = request.nextUrl

      // Rutas públicas: dejar pasar siempre
      if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
        return NextResponse.next()
      }

      // Rutas protegidas: verificar tier Premium
      const tier = await getUserTier(tokens.decodedToken.uid, tokens.token)
      // Solo redirigir si el tier es explícitamente 'free' o 'gold'.
      // Si getUserTier retorna null (error de Firestore/red), dejar pasar
      // para no bloquear usuarios premium durante una interrupción.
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
}

export const config = {
  // Matches all paths except Next.js internals and favicon.
  // /api/login and /api/logout must be included so authMiddleware can
  // intercept them to set/clear the session cookie.
  matcher: ['/((?!_next|favicon.ico).*)'],
}
