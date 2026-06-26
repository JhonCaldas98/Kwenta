import { doc, getDoc, setDoc, onSnapshot, type Unsubscribe } from 'firebase/firestore'
import { db } from './firebase'

export const backupEntities = [
  'accounts', 'categories', 'transactions', 'recurringPayments',
  'savingGoals', 'goalContributions', 'loanContacts', 'loans', 'loanPayments',
] as const

export type BackupEntity = typeof backupEntities[number]

export function backupPath(uid: string, entity: BackupEntity) {
  return `users/${uid}/backup/${entity}`
}

// Lee el documento backup de una entidad y parsea el JSON array
export async function fsGet<T>(uid: string, entity: BackupEntity): Promise<T[]> {
  const ref = doc(db, 'users', uid, 'backup', entity)
  const snap = await getDoc(ref)
  if (!snap.exists()) return []
  const raw = snap.data()?.data
  if (!raw) return []
  try {
    return JSON.parse(raw) as T[]
  } catch {
    return []
  }
}

// Escribe el array completo como JSON en el documento backup
export async function fsSet<T>(uid: string, entity: BackupEntity, data: T[]): Promise<void> {
  const ref = doc(db, 'users', uid, 'backup', entity)
  await setDoc(ref, { data: JSON.stringify(data) })
}

// Escribe el timestamp de última modificación — permite que el móvil detecte
// que web modificó datos sin esperar el backup completo.
export async function fsSetLastModified(uid: string): Promise<void> {
  const ref = doc(db, 'users', uid, 'backup', '_sync')
  await setDoc(ref, { t: Date.now() })
}

// Suscribe a cambios en tiempo real de una entidad backup
export function fsSubscribe<T>(
  uid: string,
  entity: BackupEntity,
  onChange: (data: T[]) => void,
): Unsubscribe {
  const ref = doc(db, 'users', uid, 'backup', entity)
  return onSnapshot(ref, (snap) => {
    if (!snap.exists()) { onChange([]); return }
    const raw = snap.data()?.data
    if (!raw) { onChange([]); return }
    try {
      onChange(JSON.parse(raw) as T[])
    } catch {
      onChange([])
    }
  })
}
