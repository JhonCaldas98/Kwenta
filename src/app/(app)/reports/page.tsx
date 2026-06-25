'use client'
import { useState, useMemo } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { useTransactions } from '@/hooks/useTransactions'
import { useCategories } from '@/hooks/useCategories'
import { useAccounts } from '@/hooks/useAccounts'
import { formatCurrency } from '@/lib/format'
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns'
import { es } from 'date-fns/locale'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export default function ReportsPage() {
  const { transactions } = useTransactions()
  const { categories } = useCategories()
  const { accounts } = useAccounts()
  const [months, setMonths] = useState('6')

  const monthsCount = parseInt(months)
  const currency = accounts[0]?.currency ?? 'COP'

  const barData = useMemo(() => {
    return Array.from({ length: monthsCount }, (_, i) => {
      const date = subMonths(new Date(), monthsCount - 1 - i)
      const start = startOfMonth(date).getTime()
      const end = endOfMonth(date).getTime()
      const monthTxs = transactions.filter((t) => t.date >= start && t.date <= end)
      const income = monthTxs
        .filter((t) => t.type === 'income')
        .reduce((s, t) => s + t.amount, 0)
      const expense = monthTxs
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + t.amount, 0)
      return {
        mes: format(date, 'MMM yy', { locale: es }),
        Ingresos: income,
        Gastos: expense,
      }
    })
  }, [transactions, monthsCount])

  const pieData = useMemo(() => {
    const start = startOfMonth(subMonths(new Date(), monthsCount - 1)).getTime()
    const expenses = transactions.filter(
      (t) => t.type === 'expense' && t.date >= start && t.categoryId
    )
    const byCategory: Record<string, number> = {}
    for (const tx of expenses) {
      if (tx.categoryId) {
        byCategory[tx.categoryId] = (byCategory[tx.categoryId] ?? 0) + tx.amount
      }
    }
    return Object.entries(byCategory)
      .map(([catId, value]) => {
        const cat = categories.find((c) => c.id === catId)
        return {
          name: cat?.name ?? 'Sin cat.',
          value,
          color: cat?.color ?? '#6366F1',
        }
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 8)
  }, [transactions, categories, monthsCount])

  const summary = useMemo(() => {
    const start = startOfMonth(subMonths(new Date(), monthsCount - 1)).getTime()
    const periodTxs = transactions.filter((t) => t.date >= start)
    const totalIncome = periodTxs
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0)
    const totalExpense = periodTxs
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0)
    return { totalIncome, totalExpense, net: totalIncome - totalExpense }
  }, [transactions, monthsCount])

  const tooltipStyle = {
    backgroundColor: '#111',
    border: '1px solid #222',
    borderRadius: 8,
  }

  const hasData = transactions.length > 0

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Reportes</h1>
        <Select
          value={months}
          onValueChange={(v) => {
            if (v != null) setMonths(v as string)
          }}
        >
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="3">Últimos 3 meses</SelectItem>
            <SelectItem value="6">Últimos 6 meses</SelectItem>
            <SelectItem value="12">Último año</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground mb-1">Ingresos</p>
            <p className="text-lg font-semibold text-green-500">
              {formatCurrency(summary.totalIncome, currency)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground mb-1">Gastos</p>
            <p className="text-lg font-semibold text-red-500">
              {formatCurrency(summary.totalExpense, currency)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground mb-1">Balance</p>
            <p
              className={`text-lg font-semibold ${
                summary.net >= 0 ? 'text-green-500' : 'text-red-500'
              }`}
            >
              {formatCurrency(summary.net, currency)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Bar chart: income vs expenses per month */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ingresos vs Gastos</CardTitle>
        </CardHeader>
        <CardContent>
          {!hasData ? (
            <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
              Sin transacciones para el período
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#888' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#888' }}
                  tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(value) =>
                    typeof value === 'number' ? formatCurrency(value, currency) : String(value)
                  }
                  contentStyle={tooltipStyle}
                />
                <Bar dataKey="Ingresos" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Gastos" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Pie chart: expenses by category */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Gastos por categoría</CardTitle>
        </CardHeader>
        <CardContent>
          {pieData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
              Sin gastos para el período
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) =>
                    typeof value === 'number' ? formatCurrency(value, currency) : String(value)
                  }
                  contentStyle={tooltipStyle}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
