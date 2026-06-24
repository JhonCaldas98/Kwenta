'use client'
import { useMemo } from 'react'
import { useAccounts } from '@/hooks/useAccounts'
import { useTransactions } from '@/hooks/useTransactions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card>
        <CardHeader className="pb-1">
          <CardTitle className="text-sm text-muted-foreground font-normal">
            Balance total
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{formatCurrency(totalBalance, 'COP')}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-1">
          <CardTitle className="text-sm text-muted-foreground font-normal">
            Ingresos del mes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-green-400">
            {formatCurrency(monthIncome, 'COP')}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-1">
          <CardTitle className="text-sm text-muted-foreground font-normal">
            Gastos del mes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-red-400">
            {formatCurrency(monthExpense, 'COP')}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
