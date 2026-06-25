'use client'
import { use } from 'react'
import { useAccounts } from '@/hooks/useAccounts'
import { useTransactions } from '@/hooks/useTransactions'
import { useCategories } from '@/hooks/useCategories'
import { AccountForm } from '@/components/accounts/AccountForm'
import { TransactionRow } from '@/components/transactions/TransactionRow'
import { formatCurrency } from '@/lib/format'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

export default function AccountDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { accounts, removeAccount } = useAccounts()
  const { transactions, removeTransaction } = useTransactions()
  const { categories } = useCategories()
  const router = useRouter()

  const account = accounts.find((a) => a.id === id)
  const accountTxs = transactions
    .filter((t) => t.accountId === id)
    .sort((a, b) => b.date - a.date)
    .slice(0, 50)

  if (!account) return <div className="p-6 text-muted-foreground">Cuenta no encontrada</div>

  async function handleDelete() {
    if (!confirm(`¿Eliminar la cuenta "${account!.name}"?`)) return
    await removeAccount(id)
    router.push('/accounts')
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{account.name}</h1>
        <Button variant="destructive" size="sm" onClick={handleDelete}>Eliminar</Button>
      </div>
      <p className="text-3xl font-bold">{formatCurrency(account.balance, account.currency)}</p>

      <AccountForm initialValues={account} />

      <Separator />

      <h2 className="text-lg font-semibold">Movimientos recientes</h2>
      <div className="divide-y divide-border">
        {accountTxs.length === 0 ? (
          <p className="text-muted-foreground text-sm py-4">Sin movimientos</p>
        ) : (
          accountTxs.map((tx) => (
            <TransactionRow
              key={tx.id}
              tx={tx}
              account={account}
              category={categories.find((c) => c.id === tx.categoryId)}
              onEdit={() => router.push(`/transactions?edit=${tx.id}`)}
              onDelete={removeTransaction}
            />
          ))
        )}
      </div>
    </div>
  )
}
