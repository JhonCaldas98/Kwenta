'use client'
import { formatCurrency } from '@/lib/format'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { Transaction, Account, Category } from '@/types'
import { cn } from '@/lib/utils'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useState } from 'react'

interface Props {
  tx: Transaction
  account: Account | undefined
  category: Category | undefined
  onEdit: (tx: Transaction) => void
  onDelete: (id: string) => void
}

export function TransactionRow({ tx, account, category, onEdit, onDelete }: Props) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const isExpense = tx.type === 'expense'
  const isTransfer = tx.type === 'transfer'
  const sign = isExpense ? '-' : isTransfer ? '↔' : '+'
  const dotColor = category?.color ?? account?.color ?? '#6366F1'
  const displayName = category?.name ?? (isTransfer ? 'Transferencia' : 'Sin categoría')

  return (
    <>
      <div className="flex items-center justify-between py-3 px-4 hover:bg-muted/30 rounded-lg group">
        <div className="flex items-center gap-3">
          <span
            className="w-3 h-3 rounded-full shrink-0"
            style={{ backgroundColor: dotColor }}
          />
          <div>
            <p className="text-sm font-medium">{displayName}</p>
            <p className="text-xs text-muted-foreground">
              {account?.name ?? 'Cuenta eliminada'}
              {' · '}
              {format(new Date(tx.date), "d MMM yyyy", { locale: es })}
            </p>
            {tx.note && (
              <p className="text-xs text-muted-foreground italic">{tx.note}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={cn(
              'text-sm font-semibold',
              isExpense ? 'text-red-400' : isTransfer ? 'text-blue-400' : 'text-green-400'
            )}
          >
            {sign}{formatCurrency(tx.amount, tx.currency)}
          </span>
          <div className="hidden group-hover:flex gap-1">
            <button
              onClick={() => onEdit(tx)}
              className="text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded hover:bg-muted"
            >
              Editar
            </button>
            <button
              onClick={() => setConfirmOpen(true)}
              className="text-xs text-destructive hover:text-destructive/80 px-2 py-1 rounded hover:bg-muted"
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
            Esta acción no se puede deshacer. El movimiento será eliminado.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                onDelete(tx.id)
                setConfirmOpen(false)
              }}
            >
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
