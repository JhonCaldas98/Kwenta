'use client'
import { formatCurrency } from '@/lib/format'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { Transaction, Account, Category } from '@/types'
import { getCategoryEmoji } from '@/lib/categoryIcon'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useState } from 'react'

interface Props {
  tx:       Transaction
  account:  Account | undefined
  category: Category | undefined
  onEdit:   (tx: Transaction) => void
  onDelete: (id: string) => void
}

export function TransactionRow({ tx, account, category, onEdit, onDelete }: Props) {
  const [confirmOpen, setConfirmOpen] = useState(false)

  const isExpense  = tx.type === 'expense'
  const isTransfer = tx.type === 'transfer'
  const color      = isTransfer ? '#F59E0B' : isExpense ? '#EF4444' : '#22C55E'
  const sign       = isTransfer ? '↔' : isExpense ? '−' : '+'
  const label      = category?.name ?? (isTransfer ? 'Transferencia' : 'Sin categoría')

  return (
    <>
      <div className="group flex items-center gap-3 px-4 sm:px-5 py-3 transition-colors hover:bg-white/[0.03] rounded-xl cursor-default">
        {/* Icon */}
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black"
          style={{ background: color + '18', color }}
        >
          {getCategoryEmoji(category?.icon) ?? (isTransfer ? '↔' : isExpense ? '↓' : '↑')}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">{label}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {account?.name ?? 'Cuenta eliminada'}
            {' · '}
            {format(new Date(tx.date), "d 'de' MMM", { locale: es })}
            {tx.note ? ` · ${tx.note}` : ''}
          </p>
        </div>

        {/* Amount + actions */}
        <div className="flex items-center gap-2 shrink-0">
          <p className="text-sm font-extrabold" style={{ color }}>
            {sign}{formatCurrency(tx.amount, tx.currency)}
          </p>
          <div className="hidden group-hover:flex items-center gap-1">
            <button
              onClick={() => onEdit(tx)}
              className="rounded-lg px-2 py-1 text-xs text-muted-foreground hover:text-foreground hover:bg-white/[0.06] transition-colors"
            >
              Editar
            </button>
            <button
              onClick={() => setConfirmOpen(true)}
              className="rounded-lg px-2 py-1 text-xs text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-colors"
            >
              Eliminar
            </button>
          </div>
        </div>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>¿Eliminar movimiento?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Esta acción no se puede deshacer.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancelar</Button>
            <Button
              variant="destructive"
              onClick={() => { onDelete(tx.id); setConfirmOpen(false) }}
            >
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
