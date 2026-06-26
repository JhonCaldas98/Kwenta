'use client'
import { useKwentaData } from '@/providers/FirestoreProvider'
import type { Loan, LoanPayment, LoanContact } from '@/types'

export function useLoans() {
  const { state, mutate } = useKwentaData()

  async function addLoan(loan: Loan) {
    await mutate<Loan>('loans', (prev) => [...prev, loan])
  }

  async function updateLoan(updated: Loan) {
    await mutate<Loan>('loans', (prev) =>
      prev.map((l) => (l.id === updated.id ? updated : l))
    )
  }

  async function addPayment(payment: LoanPayment) {
    await mutate<LoanPayment>('loanPayments', (prev) => [...prev, payment])
  }

  async function updatePayment(updated: LoanPayment) {
    await mutate<LoanPayment>('loanPayments', (prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    )
  }

  async function removePayment(id: string) {
    await mutate<LoanPayment>('loanPayments', (prev) => prev.filter((p) => p.id !== id))
  }

  async function addContact(contact: LoanContact) {
    await mutate<LoanContact>('loanContacts', (prev) => [...prev, contact])
  }

  async function updateContact(updated: LoanContact) {
    await mutate<LoanContact>('loanContacts', (prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    )
  }

  return {
    loans: state.loans.filter((l) => !l.closedAt),
    allLoans: state.loans,
    loanPayments: state.loanPayments,
    loanContacts: state.loanContacts.filter((c) => !c.deletedAt),
    loading: state.loading.loans || state.loading.loanPayments || state.loading.loanContacts,
    addLoan,
    updateLoan,
    addPayment,
    updatePayment,
    removePayment,
    addContact,
    updateContact,
  }
}
