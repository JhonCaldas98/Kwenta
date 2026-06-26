'use client'
import { useMemo, useState } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import { useTransactions } from '@/hooks/useTransactions'
import { useCategories } from '@/hooks/useCategories'
import { formatCurrency } from '@/lib/format'


export function ExpenseChart() {
  const { transactions } = useTransactions()
  const { categories }   = useCategories()
  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  const { data, total } = useMemo(() => {
    const now          = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime()

    const expenses = transactions.filter(
      (t) => t.type === 'expense' && t.date >= startOfMonth && !t.deletedAt && t.categoryId
    )

    const byCategory: Record<string, number> = {}
    for (const tx of expenses) {
      if (tx.categoryId) byCategory[tx.categoryId] = (byCategory[tx.categoryId] ?? 0) + tx.amount
    }

    const data = Object.entries(byCategory)
      .map(([catId, amount]) => {
        const cat = categories.find((c) => c.id === catId)
        return { name: cat?.name ?? 'Sin categoría', value: amount, color: cat?.color ?? '#6366F1' }
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 8)

    const total = data.reduce((s, d) => s + d.value, 0)
    return { data, total }
  }, [transactions, categories])

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 gap-2">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-2xl text-xl"
          style={{ background: 'rgba(99,102,241,0.10)' }}
        >
          📊
        </div>
        <p className="text-sm text-muted-foreground">Sin gastos registrados este mes</p>
      </div>
    )
  }

  const active = activeIdx !== null ? data[activeIdx] : null

  return (
    <div className="flex flex-col sm:flex-row gap-6 items-start">

      {/* ── Donut ──────────────────────────────────── */}
      <div className="relative mx-auto sm:mx-0 shrink-0 w-[160px] h-[160px] sm:w-[180px] sm:h-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%" cy="50%"
              innerRadius={52}
              outerRadius={82}
              paddingAngle={3}
              dataKey="value"
              strokeWidth={0}
              onMouseEnter={(_, i) => setActiveIdx(i)}
              onMouseLeave={() => setActiveIdx(null)}
            >
              {data.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.color}
                  opacity={activeIdx === null || activeIdx === i ? 1 : 0.35}
                  style={{ transition: 'opacity 0.2s, transform 0.2s', cursor: 'pointer' }}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Centro */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {active ? (
            <>
              <p
                className="mb-0.5 max-w-[72px] truncate text-[10px] font-bold uppercase tracking-wide"
                style={{ color: active.color }}
              >
                {active.name}
              </p>
              <p className="text-[13px] font-extrabold text-foreground leading-none">
                {formatCurrency(active.value, 'COP')}
              </p>
              <p className="mt-0.5 text-[10px] text-muted-foreground font-semibold">
                {Math.round((active.value / total) * 100)}%
              </p>
            </>
          ) : (
            <>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-0.5">
                Gastos
              </p>
              <p className="text-[13px] font-extrabold text-foreground leading-none">
                {formatCurrency(total, 'COP')}
              </p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">
                {data.length} {data.length === 1 ? 'categoría' : 'categorías'}
              </p>
            </>
          )}
        </div>
      </div>

      {/* ── Lista de categorías ─────────────────────── */}
      <div className="flex-1 w-full space-y-2.5">
        {data.map((entry, i) => {
          const pct      = total > 0 ? (entry.value / total) * 100 : 0
          const isActive = activeIdx === i

          return (
            <div
              key={i}
              className="group cursor-default select-none space-y-1.5 rounded-xl px-3 py-2.5 transition-all duration-150"
              style={{ background: isActive ? `${entry.color}12` : 'transparent' }}
              onMouseEnter={() => setActiveIdx(i)}
              onMouseLeave={() => setActiveIdx(null)}
            >
              <div className="flex items-center justify-between gap-2">
                {/* Dot + nombre */}
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-150"
                    style={{
                      background: entry.color,
                      transform: isActive ? 'scale(1.3)' : 'scale(1)',
                      boxShadow: isActive ? `0 0 6px ${entry.color}` : 'none',
                    }}
                  />
                  <span
                    className="truncate text-[13px] font-semibold transition-colors"
                    style={{ color: isActive ? '#F1F5F9' : '#94A3B8' }}
                  >
                    {entry.name}
                  </span>
                </div>
                {/* Monto + % */}
                <div className="flex items-baseline gap-1.5 shrink-0">
                  <span
                    className="text-[13px] font-extrabold transition-colors"
                    style={{ color: isActive ? entry.color : '#F1F5F9' }}
                  >
                    {formatCurrency(entry.value, 'COP')}
                  </span>
                  <span className="text-[10px] font-bold text-muted-foreground w-6 text-right">
                    {Math.round(pct)}%
                  </span>
                </div>
              </div>

              {/* Barra */}
              <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${pct}%`, background: entry.color, opacity: isActive ? 1 : 0.6 }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
