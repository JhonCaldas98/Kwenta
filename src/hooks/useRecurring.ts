'use client'
import { useKwentaData } from '@/providers/FirestoreProvider'
import type { RecurringPayment, Transaction } from '@/types'
import { nanoid } from 'nanoid'

export function useRecurring() {
  const { state, mutate } = useKwentaData()

  async function addRecurring(payment: RecurringPayment) {
    await mutate<RecurringPayment>('recurringPayments', (prev) => [...prev, payment])
  }

  async function updateRecurring(updated: RecurringPayment) {
    await mutate<RecurringPayment>('recurringPayments', (prev) =>
      prev.map((r) => (r.id === updated.id ? updated : r))
    )
  }

  async function removeRecurring(id: string) {
    await mutate<RecurringPayment>('recurringPayments', (prev) =>
      prev.filter((r) => r.id !== id)
    )
  }

  async function markAsPaid(id: string) {
    const now = Date.now()
    const payment = state.recurringPayments.find((r) => r.id === id)
    if (!payment) return

    const txId = nanoid()
    const tx: Transaction = {
      id: txId,
      accountId: payment.accountId,
      categoryId: payment.categoryId,
      amount: payment.amount,
      currency: 'COP',
      exchangeRate: 1,
      type: 'expense',
      transferAccountId: null,
      note: payment.note,
      date: now,
      recurrentId: id,
      loanPaymentId: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    }

    await mutate<Transaction>('transactions', (prev) => [...prev, tx])
    await mutate<RecurringPayment>('recurringPayments', (prev) =>
      prev.map((r) => r.id === id ? { ...r, paidAt: now, paidTxId: txId } : r)
    )
  }

  async function undoPayment(id: string) {
    const payment = state.recurringPayments.find((r) => r.id === id)
    if (!payment?.paidTxId) return

    await mutate<Transaction>('transactions', (prev) =>
      prev.map((t) => t.id === payment.paidTxId ? { ...t, deletedAt: Date.now() } : t)
    )
    await mutate<RecurringPayment>('recurringPayments', (prev) =>
      prev.map((r) => r.id === id ? { ...r, paidAt: null, paidTxId: null } : r)
    )
  }

  return {
    recurring: state.recurringPayments,
    loading: state.loading.recurringPayments,
    addRecurring,
    updateRecurring,
    removeRecurring,
    markAsPaid,
    undoPayment,
  }
}
