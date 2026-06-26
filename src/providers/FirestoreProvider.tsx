'use client'
import { createContext, useContext, useEffect, useReducer, type ReactNode } from 'react'
import { fsSubscribe, fsSet, fsSetLastModified, type BackupEntity } from '@/lib/firestore'
import type {
  Account, Category, Transaction, RecurringPayment,
  SavingGoal, GoalContribution, LoanContact, Loan, LoanPayment,
} from '@/types'

interface KwentaState {
  accounts:          Account[]
  categories:        Category[]
  transactions:      Transaction[]
  recurringPayments: RecurringPayment[]
  savingGoals:       SavingGoal[]
  goalContributions: GoalContribution[]
  loanContacts:      LoanContact[]
  loans:             Loan[]
  loanPayments:      LoanPayment[]
  loading:           Record<BackupEntity, boolean>
}

type Action =
  | { type: 'SET'; entity: BackupEntity; data: unknown[] }

const initialState: KwentaState = {
  accounts: [], categories: [], transactions: [], recurringPayments: [],
  savingGoals: [], goalContributions: [], loanContacts: [], loans: [], loanPayments: [],
  loading: {
    accounts: true, categories: true, transactions: true, recurringPayments: true,
    savingGoals: true, goalContributions: true, loanContacts: true, loans: true, loanPayments: true,
  },
}

function reducer(state: KwentaState, action: Action): KwentaState {
  switch (action.type) {
    case 'SET':
      return {
        ...state,
        [action.entity]: action.data,
        loading: { ...state.loading, [action.entity]: false },
      }
    default:
      return state
  }
}

const KwentaContext = createContext<{
  state: KwentaState
  uid: string
  mutate: <T>(entity: BackupEntity, updater: (prev: T[]) => T[]) => Promise<void>
} | null>(null)

export function FirestoreProvider({ uid, children }: { uid: string; children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    if (!uid) return
    const entities: BackupEntity[] = [
      'accounts', 'categories', 'transactions', 'recurringPayments',
      'savingGoals', 'goalContributions', 'loanContacts', 'loans', 'loanPayments',
    ]
    const unsubs = entities.map((entity) =>
      fsSubscribe(uid, entity, (data) => dispatch({ type: 'SET', entity, data }))
    )
    return () => unsubs.forEach((u) => u())
  }, [uid])

  async function mutate<T>(entity: BackupEntity, updater: (prev: T[]) => T[]) {
    const current = state[entity] as T[]
    const updated = updater(current)
    // Optimistic update
    dispatch({ type: 'SET', entity, data: updated as unknown[] })
    try {
      await fsSet(uid, entity, updated)
      // Señaliza al móvil que hay datos nuevos en la nube.
      fsSetLastModified(uid).catch(() => {})
    } catch (err) {
      // Rollback
      dispatch({ type: 'SET', entity, data: current as unknown[] })
      throw err
    }
  }

  return (
    <KwentaContext.Provider value={{ state, uid, mutate }}>
      {children}
    </KwentaContext.Provider>
  )
}

export function useKwentaData() {
  const ctx = useContext(KwentaContext)
  if (!ctx) throw new Error('useKwentaData must be used inside FirestoreProvider')
  return ctx
}
