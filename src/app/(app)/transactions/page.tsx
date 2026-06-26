'use client'
import { useState } from 'react'
import Link from 'next/link'
import { TransactionList } from '@/components/transactions/TransactionList'
import type { Transaction } from '@/types'

export default function TransactionsPage() {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [editingTx, setEditingTx] = useState<Transaction | null>(null)

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-5 sm:px-6 sm:py-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Finanzas</p>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mt-0.5">Movimientos</h1>
        </div>
        <Link
          href="/transactions/new"
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110 active:scale-95"
          style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
        >
          + Nuevo
        </Link>
      </div>

      <TransactionList onEdit={(tx) => setEditingTx(tx)} />
    </div>
  )
}
