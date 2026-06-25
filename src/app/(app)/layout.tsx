import { Sidebar } from '@/components/layout/Sidebar'
import { BottomNav } from '@/components/layout/BottomNav'
import { FirestoreProvider } from '@/providers/FirestoreProvider'
import { getTokens } from 'next-firebase-auth-edge/next/tokens'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export const dynamic: 'force-dynamic' = 'force-dynamic'

async function getCurrentUid(): Promise<string> {
  const cookieStore = await cookies()
  try {
    const tokens = await getTokens(cookieStore, {
      apiKey: process.env.FIREBASE_API_KEY!,
      cookieName: 'kwenta-session',
      cookieSignatureKeys: [process.env.COOKIE_SECRET ?? 'kwenta-dev-secret'],
      serviceAccount: undefined,
    })
    if (!tokens) redirect('/login')
    return tokens.decodedToken.uid
  } catch {
    redirect('/login')
  }
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const uid = await getCurrentUid()

  return (
    <FirestoreProvider uid={uid}>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 overflow-auto pb-16 md:pb-0">
          {children}
        </main>
        <BottomNav />
      </div>
    </FirestoreProvider>
  )
}
