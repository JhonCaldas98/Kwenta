export type Tier = 'free' | 'gold' | 'premium'

export interface User {
  id: string
  firebaseUid: string
  email: string | null
  name: string | null
  currencyDefault: string
  subscriptionTier: Tier
  lastSyncedAt: number | null
}

export interface Account {
  id: string
  userId: string
  name: string
  type: string
  balance: number
  currency: string
  exchangeRate: number
  color: string
  icon: string
  createdAt: number
  updatedAt: number
  deletedAt: number | null
}

export interface Category {
  id: string
  userId: string
  name: string
  type: string
  icon: string
  color: string
  budgetMonthly: number | null
  createdAt: number
  updatedAt: number
}

export interface Transaction {
  id: string
  accountId: string
  categoryId: string | null
  amount: number
  currency: string
  exchangeRate: number
  type: 'expense' | 'income' | 'transfer'
  transferAccountId: string | null
  note: string | null
  date: number
  recurrentId: string | null
  loanPaymentId: string | null
  createdAt: number
  updatedAt: number
  deletedAt: number | null
}

export interface RecurringPayment {
  id: string
  userId: string
  amount: number
  categoryId: string | null
  accountId: string
  frequency: string
  nextDueDate: number | null
  alertDaysBefore: number
  note: string | null
  active: number
  paidAt: number | null
  paidTxId: string | null
  paidAmount: number
}

export interface SavingGoal {
  id: string
  userId: string
  name: string
  targetAmount: number
  currentAmount: number
  deadline: number | null
  accountId: string | null
  createdAt: number
}

export interface GoalContribution {
  id: string
  goalId: string
  amount: number
  note: string | null
  date: number
  createdAt: number
}

export interface LoanContact {
  id: string
  userId: string
  name: string
  phone: string | null
  email: string | null
  note: string | null
  createdAt: number
  updatedAt: number
  deletedAt: number | null
}

export interface Loan {
  id: string
  userId: string
  contactId: string
  type: 'lent' | 'borrowed'
  totalAmount: number
  currency: string
  exchangeRate: number
  startDate: number
  dueDate: number | null
  status: 'active' | 'closed' | 'paid' | 'cancelled'
  note: string | null
  notifyEnabled: number
  notifyDaysBefore: number | null
  closedAt: number | null
  closedReason: string | null
  receiptUri: string | null
  createdAt: number
  updatedAt: number
}

export interface LoanPayment {
  id: string
  loanId: string
  amount: number
  date: number
  note: string | null
  linkedTransactionId: string | null
  receiptUri: string | null
  createdAt: number
}

export interface BackupMeta {
  backedUpAt: number
  version: number
  counts: Record<string, number>
}

export interface KwentaData {
  accounts: Account[]
  categories: Category[]
  transactions: Transaction[]
  recurringPayments: RecurringPayment[]
  savingGoals: SavingGoal[]
  goalContributions: GoalContribution[]
  loanContacts: LoanContact[]
  loans: Loan[]
  loanPayments: LoanPayment[]
}
