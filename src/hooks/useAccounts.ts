'use client'
import { useKwentaData } from '@/providers/FirestoreProvider'
import type { Account } from '@/types'

export function useAccounts() {
  const { state, mutate } = useKwentaData()

  async function addAccount(account: Account) {
    await mutate<Account>('accounts', (prev) => [...prev, account])
  }

  async function updateAccount(updated: Account) {
    await mutate<Account>('accounts', (prev) =>
      prev.map((a) => (a.id === updated.id ? updated : a))
    )
  }

  async function removeAccount(id: string) {
    await mutate<Account>('accounts', (prev) => prev.filter((a) => a.id !== id))
  }

  return {
    accounts: state.accounts,
    loading: state.loading.accounts,
    addAccount,
    updateAccount,
    removeAccount,
  }
}
