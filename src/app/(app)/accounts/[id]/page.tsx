'use client'
import { use, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { useAccounts } from '@/hooks/useAccounts'
import { useTransactions } from '@/hooks/useTransactions'
import { useCategories } from '@/hooks/useCategories'
import { AccountForm } from '@/components/accounts/AccountForm'
import { TransactionRow } from '@/components/transactions/TransactionRow'
import { formatCurrency } from '@/lib/format'
import { useRouter } from 'next/navigation'
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from '@/components/ui/sheet'

export default function AccountDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id }            = use(params)
  const { accounts, removeAccount } = useAccounts()
  const { transactions, removeTransaction } = useTransactions()
  const { categories }    = useCategories()
  const router            = useRouter()
  const [editOpen, setEditOpen] = useState(false)

  const account   = accounts.find((a) => a.id === id)
  const accountTxs = transactions
    .filter((t) => t.accountId === id)
    .sort((a, b) => b.date - a.date)
    .slice(0, 20)

  if (!account) {
    return (
      <div className="w-full max-w-2xl mx-auto px-4 py-10 text-center text-muted-foreground">
        Cuenta no encontrada
      </div>
    )
  }

  async function handleDelete() {
    if (!confirm(`¿Eliminar la cuenta "${account!.name}"?`)) return
    await removeAccount(id)
    router.push('/accounts')
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-5 sm:px-6 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/accounts"
          className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-white/[0.06]"
          style={{ border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <ArrowLeft className="h-4 w-4 text-muted-foreground" />
        </Link>
        <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground flex-1">
          Cuenta
        </p>
        <button
          onClick={() => setEditOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-white/[0.06]"
          style={{ border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <Pencil className="h-4 w-4 text-muted-foreground" />
        </button>
        <button
          onClick={handleDelete}
          className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-red-500/10"
          style={{ border: '1px solid rgba(239,68,68,0.2)' }}
        >
          <Trash2 className="h-4 w-4 text-red-400/70" />
        </button>
      </div>

      {/* Balance hero */}
      <div
        className="relative rounded-2xl overflow-hidden p-4 sm:p-6"
        style={{ background: `linear-gradient(135deg, ${account.color}dd, ${account.color}55)`, border: `1px solid ${account.color}40` }}
      >
        <div className="absolute -top-12 -right-8 w-40 h-40 rounded-full bg-white/[0.07] pointer-events-none" />
        <div className="relative">
          <h1 className="text-lg font-bold text-white mb-1">{account.name}</h1>
          <p className="text-3xl sm:text-4xl font-black text-white leading-none">
            {formatCurrency(account.balance, account.currency)}
          </p>
          <p className="text-sm text-white/60 mt-2 capitalize">{account.type}</p>
        </div>
      </div>

      {/* Movimientos */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-3">
          Movimientos recientes
        </p>
        <div
          className="rounded-2xl overflow-hidden"
          style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          {accountTxs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-2">
              <p className="text-3xl">📭</p>
              <p className="text-sm text-muted-foreground">Sin movimientos en esta cuenta</p>
            </div>
          ) : (
            accountTxs.map((tx, i) => (
              <div key={tx.id} style={{ borderTop: i > 0 ? '1px solid rgba(255,255,255,0.04)' : undefined }}>
                <TransactionRow
                  tx={tx}
                  account={account}
                  category={categories.find((c) => c.id === tx.categoryId)}
                  onEdit={() => router.push(`/transactions?edit=${tx.id}`)}
                  onDelete={removeTransaction}
                />
              </div>
            ))
          )}
        </div>
      </div>

      {/* Edit sheet */}
      <Sheet open={editOpen} onOpenChange={setEditOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Editar cuenta</SheetTitle>
          </SheetHeader>
          <div className="p-4">
            <AccountForm initialValues={account} onSuccess={() => setEditOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
