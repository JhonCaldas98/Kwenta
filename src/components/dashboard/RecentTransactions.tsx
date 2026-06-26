'use client'
import Link from 'next/link'
import { useMemo } from 'react'
import { ArrowRight } from 'lucide-react'
import { useTransactions } from '@/hooks/useTransactions'
import { useCategories } from '@/hooks/useCategories'
import { formatCurrency } from '@/lib/format'
import { getCategoryEmoji } from '@/lib/categoryIcon'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export function RecentTransactions() {
  const { transactions } = useTransactions()
  const { categories }   = useCategories()

  const recent = useMemo(
    () => [...transactions].sort((a, b) => b.date - a.date).slice(0, 6),
    [transactions],
  )

  if (recent.length === 0) return null

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.05)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-5 pt-4 sm:pt-5 pb-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            Actividad
          </p>
          <p className="text-base font-bold text-foreground mt-0.5">Últimos movimientos</p>
        </div>
        <Link
          href="/transactions"
          className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          Ver todos <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Lista */}
      <div>
        {recent.map((tx, i) => {
          const cat        = categories.find((c) => c.id === tx.categoryId)
          const isIncome   = tx.type === 'income'
          const isTransfer = tx.type === 'transfer'
          const color      = isTransfer ? '#F59E0B' : isIncome ? '#22C55E' : '#EF4444'
          const sign       = isTransfer ? '↔' : isIncome ? '+' : '-'

          return (
            <div
              key={tx.id}
              className="flex items-center gap-3 px-4 sm:px-5 py-3"
              style={{ borderTop: i > 0 ? '1px solid rgba(255,255,255,0.04)' : undefined }}
            >
              {/* Icono */}
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black"
                style={{ background: color + '18', color }}
              >
                {getCategoryEmoji(cat?.icon) ?? (isTransfer ? '↔' : isIncome ? '↑' : '↓')}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {cat?.name ?? (isTransfer ? 'Transferencia' : 'Sin categoría')}
                </p>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(tx.date), "d 'de' MMM", { locale: es })}
                  {tx.note ? ` · ${tx.note}` : ''}
                </p>
              </div>

              {/* Monto */}
              <p className="shrink-0 text-sm font-extrabold" style={{ color }}>
                {sign}{formatCurrency(tx.amount, tx.currency)}
              </p>
            </div>
          )
        })}
      </div>

      {/* Footer link */}
      <Link
        href="/transactions/new"
        className="flex items-center justify-center gap-1.5 py-3 text-xs font-bold text-primary/70 hover:text-primary transition-colors"
        style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}
      >
        + Registrar movimiento
      </Link>
    </div>
  )
}
