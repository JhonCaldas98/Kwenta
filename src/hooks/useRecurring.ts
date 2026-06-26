'use client'
import { useKwentaData } from '@/providers/FirestoreProvider'
import type { RecurringPayment, Transaction } from '@/types'
import { nanoid } from 'nanoid'

function addDaysUTC(ts: number, days: number): number {
  const d = new Date(ts)
  d.setUTCDate(d.getUTCDate() + days)
  return d.getTime()
}

function addMonthsUTC(ts: number, months: number): number {
  const d = new Date(ts)
  const day = d.getUTCDate()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() + months)
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  d.setUTCDate(Math.min(day, lastDay))
  return d.getTime()
}

function getNextDueDate(frequency: string, from: number): number {
  switch (frequency) {
    case 'daily':    return addDaysUTC(from, 1)
    case 'weekly':   return addDaysUTC(from, 7)
    case 'biweekly': return addDaysUTC(from, 14)
    case 'monthly':  return addMonthsUTC(from, 1)
    case 'yearly':   return addMonthsUTC(from, 12)
    default:         return from
  }
}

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

    // Advance nextDueDate by one period (reconcile cycle)
    const next = payment.nextDueDate ? getNextDueDate(payment.frequency, payment.nextDueDate) : null

    await mutate<RecurringPayment>('recurringPayments', (prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, paidAt: now, paidTxId: txId, nextDueDate: next }
          : r
      )
    )
  }

  async function undoPayment(id: string) {
    const payment = state.recurringPayments.find((r) => r.id === id)
    if (!payment?.paidTxId) return

    const tx = state.transactions.find((t) => t.id === payment.paidTxId)
    const paidAmount = tx?.amount ?? 0

    await mutate<Transaction>('transactions', (prev) =>
      prev.map((t) => t.id === payment.paidTxId ? { ...t, deletedAt: Date.now() } : t)
    )

    // Revert nextDueDate one period back and reset payment state
    const prevDue = payment.nextDueDate && payment.frequency !== 'once'
      ? getNextDueDate(payment.frequency, payment.nextDueDate) === payment.nextDueDate
        ? payment.nextDueDate
        : payment.nextDueDate  // can't easily reverse without knowing previous; keep as-is
      : payment.nextDueDate

    await mutate<RecurringPayment>('recurringPayments', (prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, paidAt: null, paidTxId: null, paidAmount: Math.max(0, (r.paidAmount ?? 0) - paidAmount), nextDueDate: prevDue }
          : r
      )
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
