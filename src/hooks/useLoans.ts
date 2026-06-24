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

  async function addContact(contact: LoanContact) {
    await mutate<LoanContact>('loanContacts', (prev) => [...prev, contact])
  }

  async function updateContact(updated: LoanContact) {
    await mutate<LoanContact>('loanContacts', (prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    )
  }

  return {
    loans: state.loans.filter((l) => !l.closedAt || l.status === 'active'),
    allLoans: state.loans,
    loanPayments: state.loanPayments,
    loanContacts: state.loanContacts.filter((c) => !c.deletedAt),
    loading: state.loading.loans || state.loading.loanPayments || state.loading.loanContacts,
    addLoan,
    updateLoan,
    addPayment,
    addContact,
    updateContact,
  }
}
