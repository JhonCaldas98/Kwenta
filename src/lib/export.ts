import Papa from 'papaparse'
import { format } from 'date-fns'
import type { Transaction, Account, Category } from '@/types'

export function exportTransactionsCSV(
  transactions: Transaction[],
  accounts:     Account[],
  categories:   Category[],
): void {
  const accountMap  = Object.fromEntries(accounts.map((a) => [a.id, a.name]))
  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c.name]))

  const rows = transactions
    .filter((t) => !t.deletedAt)
    .sort((a, b) => b.date - a.date)
    .map((t) => ({
      Fecha:     format(new Date(t.date), 'dd/MM/yyyy'),
      Tipo:      t.type === 'expense' ? 'Gasto' : t.type === 'income' ? 'Ingreso' : 'Transferencia',
      Monto:     t.amount,
      Moneda:    t.currency,
      Cuenta:    accountMap[t.accountId] ?? '',
      Categoría: t.categoryId ? (categoryMap[t.categoryId] ?? '') : '',
      Nota:      t.note ?? '',
    }))

  const csv  = Papa.unparse(rows)
  // BOM para Excel
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url  = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href     = url
  link.download = `kwenta-transacciones-${format(new Date(), 'yyyy-MM-dd')}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
