import { NextRequest } from 'next/server'
import { removeAuthCookies } from 'next-firebase-auth-edge/next/cookies'

export async function POST(request: NextRequest) {
  return removeAuthCookies(request.headers, {
    cookieName: 'kwenta-session',
    cookieSerializeOptions: {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
    },
  })
}
