import { type NextRequest, NextResponse } from 'next/server'
import { getTokens } from 'next-firebase-auth-edge/next/tokens'
import { cookies } from 'next/headers'
import crypto from 'crypto'
import { initializeApp, getApps, cert } from 'firebase-admin/app'
import { getStorage } from 'firebase-admin/storage'

const BUCKET       = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!
const CLIENT_EMAIL = process.env.FIREBASE_CLIENT_EMAIL!
const PRIVATE_KEY  = (process.env.FIREBASE_PRIVATE_KEY ?? '').replace(/\\n/g, '\n')

// Initialize Admin SDK once (Next.js hot-reload safe)
if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId:   process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
      clientEmail: CLIENT_EMAIL,
      privateKey:  PRIVATE_KEY,
    }),
    storageBucket: BUCKET,
  })
}

const AUTH_OPTIONS = {
  apiKey:              process.env.FIREBASE_API_KEY!,
  cookieName:          'kwenta-session',
  cookieSignatureKeys: [process.env.COOKIE_SECRET ?? 'kwenta-dev-secret'],
  serviceAccount: {
    projectId:   process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
    clientEmail: CLIENT_EMAIL,
    privateKey:  PRIVATE_KEY,
  },
}

export async function POST(request: NextRequest) {
  // Validate session
  const cookieStore = await cookies()
  let uid: string
  try {
    const tokens = await getTokens(cookieStore, AUTH_OPTIONS)
    if (!tokens) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    uid = tokens.decodedToken.uid
  } catch {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  // Parse form data
  const formData  = await request.formData()
  const file      = formData.get('file') as File | null
  const paymentId = formData.get('paymentId') as string | null

  if (!file || !paymentId) {
    return NextResponse.json({ error: 'file y paymentId requeridos' }, { status: 400 })
  }
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: 'Imagen demasiado grande (máx 10 MB)' }, { status: 413 })
  }

  const ext         = file.name.split('.').pop()?.toLowerCase() ?? 'jpg'
  const storagePath = `receipts/${uid}/${paymentId}.${ext}`
  const contentType = file.type || 'image/jpeg'

  try {
    const bytes         = Buffer.from(await file.arrayBuffer())
    const downloadToken = crypto.randomUUID()

    const fileRef = getStorage().bucket().file(storagePath)
    await fileRef.save(bytes, {
      metadata: {
        contentType,
        metadata: { firebaseStorageDownloadTokens: downloadToken },
      },
    })

    const encodedPath = encodeURIComponent(storagePath)
    const url = `https://firebasestorage.googleapis.com/v0/b/${BUCKET}/o/${encodedPath}?alt=media&token=${downloadToken}`
    return NextResponse.json({ url })
  } catch (err) {
    console.error('[upload-receipt]', err)
    const msg = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
