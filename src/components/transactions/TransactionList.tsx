'use client'
import { useState, useMemo } from 'react'
import { useTransactions } from '@/hooks/useTransactions'
import { useAccounts } from '@/hooks/useAccounts'
import { useCategories } from '@/hooks/useCategories'
import { TransactionRow } from './TransactionRow'
import type { Transaction } from '@/types'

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

const CHIP = (active: boolean, color?: string) =>
  `px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
    active
      ? 'text-white border-transparent'
      : 'text-muted-foreground border-white/[0.06] hover:text-foreground hover:border-white/10'
  }`

export function TransactionList({ onEdit }: Props) {
  const { transactions, removeTransaction } = useTransactions()
  const { accounts }   = useAccounts()
  const { categories } = useCategories()

  const [filterType,    setFilterType]    = useState<string>('all')
  const [filterAccount, setFilterAccount] = useState<string>('all')
  const [filterMonth,   setFilterMonth]   = useState<string>(currentYearMonth())

  const filtered = useMemo(() => {
    return transactions
      .filter((t) => filterType === 'all' || t.type === filterType)
      .filter((t) => filterAccount === 'all' || t.accountId === filterAccount)
      .filter((t) => {
        if (filterMonth === 'all') return true
        const d = new Date(t.date)
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` === filterMonth
      })
      .sort((a, b) => b.date - a.date)
      .slice(0, 100)
  }, [transactions, filterType, filterAccount, filterMonth])

  const availableMonths = useMemo(() => {
    const set = new Set<string>()
    transactions.forEach((t) => {
      const d = new Date(t.date)
      set.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
    })
    return Array.from(set).sort((a, b) => b.localeCompare(a))
  }, [transactions])

  const activeAccounts = accounts.filter((a) => !a.deletedAt)

  return (
    <div className="space-y-4">
      {/* Filtros tipo */}
      <div className="flex gap-1.5 flex-wrap">
        {[
          { value: 'all',      label: 'Todos',           bg: 'linear-gradient(135deg, #6366F1, #4C1D95)' },
          { value: 'expense',  label: 'Gastos',          bg: 'linear-gradient(135deg, #EF4444, #b91c1c)' },
          { value: 'income',   label: 'Ingresos',        bg: 'linear-gradient(135deg, #22C55E, #16a34a)' },
          { value: 'transfer', label: 'Transferencias',  bg: 'linear-gradient(135deg, #F59E0B, #b45309)' },
        ].map(({ value, label, bg }) => {
          const active = filterType === value
          return (
            <button
              key={value}
              onClick={() => setFilterType(value)}
              className={CHIP(active)}
              style={active ? { background: bg } : { background: '#1E293B' }}
            >
              {label}
            </button>
          )
        })}
      </div>

      {/* Filtro mes + cuenta */}
      <div className="flex gap-1.5 flex-wrap">
        {/* Mes actual / all */}
        {[{ value: currentYearMonth(), label: 'Este mes' }, { value: 'all', label: 'Todos' }, ...availableMonths
          .filter((m) => m !== currentYearMonth())
          .slice(0, 5)
          .map((ym) => {
            const [year, month] = ym.split('-')
            return { value: ym, label: `${MONTHS[parseInt(month, 10) - 1].substring(0, 3)} ${year}` }
          }),
        ].map(({ value, label }) => {
          const active = filterMonth === value
          return (
            <button
              key={value}
              onClick={() => setFilterMonth(value)}
              className={CHIP(active)}
              style={active
                ? { background: 'linear-gradient(135deg, #334155, #1E293B)', color: 'white' }
                : { background: '#1E293B' }}
            >
              {label}
            </button>
          )
        })}

        {activeAccounts.length > 1 && (
          <>
            <span className="self-center text-white/20 text-xs">|</span>
            <button
              onClick={() => setFilterAccount('all')}
              className={CHIP(filterAccount === 'all')}
              style={filterAccount === 'all'
                ? { background: 'linear-gradient(135deg, #334155, #1E293B)', color: 'white' }
                : { background: '#1E293B' }}
            >
              Todas
            </button>
            {activeAccounts.map((a) => {
              const active = filterAccount === a.id
              return (
                <button
                  key={a.id}
                  onClick={() => setFilterAccount(a.id)}
                  className={CHIP(active)}
                  style={active
                    ? { background: a.color, border: 'none' }
                    : { background: '#1E293B' }}
                >
                  {a.name}
                </button>
              )
            })}
          </>
        )}
      </div>

      {/* Lista */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}
      >
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 gap-2">
            <span className="text-3xl">📭</span>
            <p className="text-sm text-muted-foreground">Sin movimientos para este filtro</p>
          </div>
        ) : (
          filtered.map((tx, i) => (
            <div
              key={tx.id}
              style={{ borderTop: i > 0 ? '1px solid rgba(255,255,255,0.04)' : undefined }}
            >
              <TransactionRow
                tx={tx}
                account={accounts.find((a) => a.id === tx.accountId)}
                category={categories.find((c) => c.id === tx.categoryId)}
                onEdit={onEdit}
                onDelete={removeTransaction}
              />
            </div>
          ))
        )}
      </div>
    </div>
  )
}
