'use client'
import { useState, useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { useTransactions } from '@/hooks/useTransactions'
import { useCategories } from '@/hooks/useCategories'
import { useAccounts } from '@/hooks/useAccounts'
import { formatCurrency } from '@/lib/format'
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns'
import { es } from 'date-fns/locale'

const PERIOD_OPTIONS = [
  { value: '3',  label: '3 meses' },
  { value: '6',  label: '6 meses' },
  { value: '12', label: '1 año' },
]

const TOOLTIP_STYLE = {
  backgroundColor: '#0F172A',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 12,
  color: '#F1F5F9',
  fontSize: 12,
}

export default function ReportsPage() {
  const { transactions } = useTransactions()
  const { categories }   = useCategories()
  const { accounts }     = useAccounts()
  const [months, setMonths] = useState('6')

  const monthsCount = parseInt(months)
  const currency    = accounts[0]?.currency ?? 'COP'

  const barData = useMemo(() => {
    return Array.from({ length: monthsCount }, (_, i) => {
      const date  = subMonths(new Date(), monthsCount - 1 - i)
      const start = startOfMonth(date).getTime()
      const end   = endOfMonth(date).getTime()
      const txs   = transactions.filter((t) => t.date >= start && t.date <= end)
      return {
        mes:      format(date, 'MMM yy', { locale: es }),
        Ingresos: txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        Gastos:   txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      }
    })
  }, [transactions, monthsCount])

  const pieData = useMemo(() => {
    const start = startOfMonth(subMonths(new Date(), monthsCount - 1)).getTime()
    const byCategory: Record<string, number> = {}
    transactions
      .filter((t) => t.type === 'expense' && t.date >= start && t.categoryId)
      .forEach((t) => {
        if (t.categoryId) byCategory[t.categoryId] = (byCategory[t.categoryId] ?? 0) + t.amount
      })
    return Object.entries(byCategory)
      .map(([catId, value]) => {
        const cat = categories.find((c) => c.id === catId)
        return { name: cat?.name ?? 'Sin cat.', value, color: cat?.color ?? '#6366F1' }
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 8)
  }, [transactions, categories, monthsCount])

  const summary = useMemo(() => {
    const start     = startOfMonth(subMonths(new Date(), monthsCount - 1)).getTime()
    const periodTxs = transactions.filter((t) => t.date >= start)
    const totalIncome  = periodTxs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const totalExpense = periodTxs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    return { totalIncome, totalExpense, net: totalIncome - totalExpense }
  }, [transactions, monthsCount])

  const hasData = transactions.length > 0

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-5 sm:px-6 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Análisis</p>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mt-0.5">Reportes</h1>
        </div>
        {/* Period selector — pill chips */}
        <div
          className="flex gap-1 p-1 rounded-xl"
          style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          {PERIOD_OPTIONS.map(({ value, label }) => {
            const active = months === value
            return (
              <button
                key={value}
                onClick={() => setMonths(value)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                style={{
                  background: active ? '#334155' : 'transparent',
                  color: active ? '#F1F5F9' : '#64748B',
                }}
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { label: 'Ingresos', value: summary.totalIncome,  color: '#22C55E', Icon: TrendingUp,   bg: 'rgba(34,197,94,0.10)'  },
          { label: 'Gastos',   value: summary.totalExpense, color: '#EF4444', Icon: TrendingDown,  bg: 'rgba(239,68,68,0.10)'  },
          { label: 'Balance',  value: summary.net,          color: summary.net >= 0 ? '#22C55E' : '#EF4444', Icon: Minus, bg: 'rgba(99,102,241,0.10)' },
        ].map(({ label, value, color, Icon, bg }) => (
          <div
            key={label}
            className="rounded-2xl p-3 sm:p-4"
            style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div
              className="flex h-7 w-7 items-center justify-center rounded-lg mb-2"
              style={{ background: bg }}
            >
              <Icon className="h-3.5 w-3.5" style={{ color }} />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
            <p className="text-sm sm:text-base font-extrabold mt-0.5 leading-tight" style={{ color }}>
              {formatCurrency(value, currency)}
            </p>
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div className="px-4 sm:px-5 pt-4 sm:pt-5 pb-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Evolución</p>
          <p className="text-base font-bold text-foreground mt-0.5">Ingresos vs Gastos</p>
        </div>
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3">
          {!hasData ? (
            <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
              Sin transacciones para el período
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={barData} margin={{ top: 0, right: 4, left: -16, bottom: 0 }}>
                <XAxis
                  dataKey="mes"
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  tickFormatter={(v: number) => `$${(v / 1_000_000).toFixed(1)}M`}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => typeof value === 'number' ? formatCurrency(value, currency) : String(value)}
                  contentStyle={TOOLTIP_STYLE}
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                />
                <Bar dataKey="Ingresos" fill="#22C55E" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="Gastos"   fill="#EF4444" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Pie + legend */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div className="px-4 sm:px-5 pt-4 sm:pt-5 pb-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Distribución</p>
          <p className="text-base font-bold text-foreground mt-0.5">Gastos por categoría</p>
        </div>
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3">
          {pieData.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
              Sin gastos para el período
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              {/* Donut */}
              <div className="mx-auto sm:mx-0 shrink-0 w-[160px] h-[160px] sm:w-[180px] sm:h-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%" cy="50%"
                      innerRadius="52%" outerRadius="82%"
                      paddingAngle={3}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => typeof value === 'number' ? formatCurrency(value, currency) : String(value)}
                      contentStyle={TOOLTIP_STYLE}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legend */}
              <div className="flex-1 w-full space-y-2">
                {pieData.map((entry, i) => {
                  const total = pieData.reduce((s, d) => s + d.value, 0)
                  const pct   = total > 0 ? Math.round((entry.value / total) * 100) : 0
                  return (
                    <div key={i} className="flex items-center gap-2">
                      <div className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: entry.color }} />
                      <span className="flex-1 truncate text-[12px] text-muted-foreground">{entry.name}</span>
                      <span className="text-[12px] font-bold text-foreground">{formatCurrency(entry.value, currency)}</span>
                      <span className="text-[10px] font-bold text-muted-foreground w-6 text-right">{pct}%</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
