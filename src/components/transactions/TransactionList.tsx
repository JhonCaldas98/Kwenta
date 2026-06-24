'use client'
import { useState, useMemo } from 'react'
import { useTransactions } from '@/hooks/useTransactions'
import { useAccounts } from '@/hooks/useAccounts'
import { useCategories } from '@/hooks/useCategories'
import { TransactionRow } from './TransactionRow'
import type { Transaction } from '@/types'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Props {
  onEdit: (tx: Transaction) => void
}

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

function currentYearMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export function TransactionList({ onEdit }: Props) {
  const { transactions, removeTransaction } = useTransactions()
  const { accounts } = useAccounts()
  const { categories } = useCategories()

  const [filterType, setFilterType] = useState<string>('all')
  const [filterAccount, setFilterAccount] = useState<string>('all')
  const [filterMonth, setFilterMonth] = useState<string>(currentYearMonth())

  const filtered = useMemo(() => {
    return transactions
      .filter((t) => filterType === 'all' || t.type === filterType)
      .filter((t) => filterAccount === 'all' || t.accountId === filterAccount)
      .filter((t) => {
        if (filterMonth === 'all') return true
        const d = new Date(t.date)
        const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        return ym === filterMonth
      })
      .sort((a, b) => b.date - a.date)
      .slice(0, 100)
  }, [transactions, filterType, filterAccount, filterMonth])

  // Build list of available year-months from all transactions
  const availableMonths = useMemo(() => {
    const set = new Set<string>()
    transactions.forEach((t) => {
      const d = new Date(t.date)
      set.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
    })
    return Array.from(set).sort((a, b) => b.localeCompare(a))
  }, [transactions])

  return (
    <div className="space-y-4">
      {/* Filter controls */}
      <div className="flex gap-2 flex-wrap">
        {/* Type filter */}
        <Select value={filterType} onValueChange={(v) => { if (v != null) setFilterType(v) }}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="expense">Gastos</SelectItem>
            <SelectItem value="income">Ingresos</SelectItem>
            <SelectItem value="transfer">Transferencias</SelectItem>
          </SelectContent>
        </Select>

        {/* Account filter */}
        <Select value={filterAccount} onValueChange={(v) => { if (v != null) setFilterAccount(v) }}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Cuenta" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las cuentas</SelectItem>
            {accounts
              .filter((a) => !a.deletedAt)
              .map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>

        {/* Month filter */}
        <Select value={filterMonth} onValueChange={(v) => { if (v != null) setFilterMonth(v) }}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Mes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los meses</SelectItem>
            {availableMonths.map((ym) => {
              const [year, month] = ym.split('-')
              return (
                <SelectItem key={ym} value={ym}>
                  {MONTHS[parseInt(month, 10) - 1]} {year}
                </SelectItem>
              )
            })}
          </SelectContent>
        </Select>
      </div>

      {/* Transaction rows */}
      <div className="divide-y divide-border">
        {filtered.length === 0 ? (
          <p className="text-center text-muted-foreground py-12 text-sm">
            Sin transacciones
          </p>
        ) : (
          filtered.map((tx) => (
            <TransactionRow
              key={tx.id}
              tx={tx}
              account={accounts.find((a) => a.id === tx.accountId)}
              category={categories.find((c) => c.id === tx.categoryId)}
              onEdit={onEdit}
              onDelete={removeTransaction}
            />
          ))
        )}
      </div>
    </div>
  )
}
