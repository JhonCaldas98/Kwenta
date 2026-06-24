// Mock firebase to prevent initialization side-effects in unit tests
jest.mock('@/lib/firebase', () => ({
  auth: {},
  db: {},
}))

import { backupPath, backupEntities } from '@/lib/firestore'

describe('backupPath', () => {
  it('builds correct Firestore path', () => {
    expect(backupPath('uid123', 'accounts')).toBe('users/uid123/backup/accounts')
    expect(backupPath('uid123', 'transactions')).toBe('users/uid123/backup/transactions')
  })
})

describe('backupEntities', () => {
  it('includes all expected entities', () => {
    const expected = [
      'accounts', 'categories', 'transactions', 'recurringPayments',
      'savingGoals', 'goalContributions', 'loanContacts', 'loans', 'loanPayments',
    ]
    expect(backupEntities).toEqual(expect.arrayContaining(expected))
    expect(backupEntities.length).toBe(expected.length)
  })
})
