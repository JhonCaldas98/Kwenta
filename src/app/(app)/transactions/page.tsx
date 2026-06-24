'use client'
import { useState } from 'react'
import Link from 'next/link'
import { TransactionList } from '@/components/transactions/TransactionList'
import { Button } from '@/components/ui/button'
import type { Transaction } from '@/types'

export default function TransactionsPage() {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [editingTx, setEditingTx] = useState<Transaction | null>(null)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Movimientos</h1>
        <Link href="/transactions/new">
          <Button size="sm">+ Nuevo</Button>
        </Link>
      </div>
      <TransactionList onEdit={(tx) => setEditingTx(tx)} />
    </div>
  )
}
