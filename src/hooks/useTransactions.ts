'use client'
import { useKwentaData } from '@/providers/FirestoreProvider'
import type { Transaction } from '@/types'

export function useTransactions() {
  const { state, mutate } = useKwentaData()

  async function addTransaction(tx: Transaction) {
    await mutate<Transaction>('transactions', (prev) => [...prev, tx])
  }

  async function updateTransaction(updated: Transaction) {
    await mutate<Transaction>('transactions', (prev) =>
      prev.map((t) => (t.id === updated.id ? updated : t))
    )
  }

  async function removeTransaction(id: string) {
    await mutate<Transaction>('transactions', (prev) =>
      prev.map((t) => t.id === id ? { ...t, deletedAt: Date.now() } : t)
    )
  }

  const active = state.transactions.filter((t) => !t.deletedAt)

  return {
    transactions: active,
    allTransactions: state.transactions,
    loading: state.loading.transactions,
    addTransaction,
    updateTransaction,
    removeTransaction,
  }
}
