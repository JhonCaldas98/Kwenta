'use client'
import { useMemo } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { useTransactions } from '@/hooks/useTransactions'
import { useCategories } from '@/hooks/useCategories'
import { formatCurrency } from '@/lib/format'

export function ExpenseChart() {
  const { transactions } = useTransactions()
  const { categories } = useCategories()

  const data = useMemo(() => {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime()

    const expenses = transactions.filter(
      (t) =>
        t.type === 'expense' &&
        t.date >= startOfMonth &&
        !t.deletedAt &&
        t.categoryId
    )

    const byCategory: Record<string, number> = {}
    for (const tx of expenses) {
      if (tx.categoryId) {
        byCategory[tx.categoryId] = (byCategory[tx.categoryId] ?? 0) + tx.amount
      }
    }

    return Object.entries(byCategory)
      .map(([catId, amount]) => {
        const cat = categories.find((c) => c.id === catId)
        return {
          name: cat?.name ?? 'Sin categoria',
          value: amount,
          color: cat?.color ?? '#6366F1',
        }
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 8)
  }, [transactions, categories])

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
        Sin gastos este mes
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={2}
          dataKey="value"
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value) =>
            typeof value === 'number' ? formatCurrency(value, 'COP') : String(value)
          }
          contentStyle={{
            backgroundColor: '#111',
            border: '1px solid #222',
            borderRadius: 8,
          }}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}
