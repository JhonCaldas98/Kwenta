export async function getUserTier(uid: string, idToken: string): Promise<string | null> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/subscriptions/${uid}`
  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${idToken}` },
    })
    if (!res.ok) return null
    const doc = await res.json()
    return doc?.fields?.tier?.stringValue ?? null
  } catch {
    return null
  }
}
