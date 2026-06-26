'use client'
import { useMemo } from 'react'
import { Calendar, TrendingUp, TrendingDown } from 'lucide-react'
import { useAccounts } from '@/hooks/useAccounts'
import { useTransactions } from '@/hooks/useTransactions'
import { formatCurrency } from '@/lib/format'

export function BalanceSummary() {
  const { accounts } = useAccounts()
  const { transactions } = useTransactions()

  const { totalBalance, monthIncome, monthExpense } = useMemo(() => {
    const totalBalance = accounts
      .filter((a) => !a.deletedAt)
      .reduce((sum, a) => sum + a.balance * a.exchangeRate, 0)

    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime()

    const monthTxs = transactions.filter(
      (t) => t.date >= startOfMonth && !t.deletedAt
    )
    const monthIncome = monthTxs
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0)
    const monthExpense = monthTxs
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0)

    return { totalBalance, monthIncome, monthExpense }
  }, [accounts, transactions])

  const monthLabel = new Date().toLocaleDateString('es-CO', {
    month: 'long',
    year: 'numeric',
  })

  return (
    <div
      className="relative rounded-2xl overflow-hidden p-4 sm:p-6 border border-white/10"
      style={{ background: 'linear-gradient(135deg, #6366F1 0%, #4C1D95 100%)' }}
    >
      {/* Orbs decorativos */}
      <div className="absolute -top-16 -right-10 w-48 h-48 rounded-full bg-white/[0.07] pointer-events-none" />
      <div className="absolute -bottom-10 left-2 w-32 h-32 rounded-full bg-white/[0.04] pointer-events-none" />

      {/* Gloss */}
      <div
        className="absolute inset-x-0 top-0 h-1/2 pointer-events-none"
        style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.14), transparent)' }}
      />

      {/* Contenido */}
      <div className="relative">
        <p className="text-[11px] font-bold tracking-[1.5px] text-white/60 uppercase mb-1">
          Balance total
        </p>

        <p className="text-[26px] sm:text-4xl font-black text-white tracking-tight mb-2 leading-none">
          {formatCurrency(totalBalance, 'COP')}
        </p>

        <div className="flex items-center gap-1.5 mb-5">
          <Calendar className="w-3 h-3 text-white/50" />
          <span className="text-[11px] font-semibold text-white/60 capitalize">
            {monthLabel}
          </span>
        </div>

        {/* Panel ingresos / gastos */}
        <div className="rounded-xl bg-black/20 backdrop-blur-sm px-3 py-2.5 sm:px-4 sm:py-3 flex items-center gap-3 sm:gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-1 mb-0.5">
              <TrendingUp className="w-3 h-3 text-green-300" />
              <span className="text-[11px] font-semibold text-white/60">Ingresos</span>
            </div>
            <p className="text-[13px] sm:text-[15px] font-extrabold text-green-300 leading-none">
              {formatCurrency(monthIncome, 'COP')}
            </p>
          </div>

          <div className="w-px h-8 bg-white/15" />

          <div className="flex-1">
            <div className="flex items-center gap-1 mb-0.5">
              <TrendingDown className="w-3 h-3 text-red-300" />
              <span className="text-[11px] font-semibold text-white/60">Gastos</span>
            </div>
            <p className="text-[13px] sm:text-[15px] font-extrabold text-red-300 leading-none">
              {formatCurrency(monthExpense, 'COP')}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
