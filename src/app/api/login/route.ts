import { NextRequest } from 'next/server'
import { setAuthCookies } from 'next-firebase-auth-edge/next/cookies'

const authOptions = {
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
}

export async function POST(request: NextRequest) {
  try {
    return await setAuthCookies(request.headers, authOptions)
  } catch (err) {
    console.error('[api/login] Error:', err)
    return Response.json({ error: String(err) }, { status: 500 })
  }
}
