'use client'
import { formatCurrency } from '@/lib/format'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { RecurringPayment, Category, Account } from '@/types'
import { cn } from '@/lib/utils'

interface Props {
  payment:  RecurringPayment
  category: Category | undefined
  account:  Account | undefined
  onPay:    (id: string) => void
  onUndo:   (id: string) => void
  onDelete: (id: string) => void
}

export function RecurringRow({ payment, category, account, onPay, onUndo, onDelete }: Props) {
  const isPaid    = !!payment.paidAt
  const isOverdue = !isPaid && payment.nextDueDate != null && payment.nextDueDate < Date.now()

  return (
    <div
      className={cn(
        'flex items-center justify-between py-3 px-4 rounded-lg',
        isPaid ? 'opacity-60' : isOverdue ? 'bg-red-950/20' : 'hover:bg-muted/30',
      )}
    >
      <div className="flex items-center gap-3">
        <span
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
          style={{ backgroundColor: category?.color ?? '#6366F1' }}
        >
          {(category?.name ?? 'R').charAt(0)}
        </span>
        <div>
          <p className="text-sm font-medium flex items-center gap-2">
            {payment.note ?? category?.name ?? 'Pago recurrente'}
            {isPaid && (
              <Badge variant="secondary" className="text-xs">
                Pagado ✓
              </Badge>
            )}
            {isOverdue && !isPaid && (
              <Badge variant="destructive" className="text-xs">
                Vencido
              </Badge>
            )}
          </p>
          <p className="text-xs text-muted-foreground">
            {account?.name}
            {payment.nextDueDate != null &&
              ` · Vence ${format(new Date(payment.nextDueDate), 'd MMM', { locale: es })}`}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <p className="text-sm font-semibold">
          {formatCurrency(payment.amount, account?.currency ?? 'COP')}
        </p>
        {isPaid ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onUndo(payment.id)}
            className="text-xs h-7"
          >
            Deshacer
          </Button>
        ) : (
          <Button size="sm" onClick={() => onPay(payment.id)} className="text-xs h-7">
            Pagar
          </Button>
        )}
        <button
          onClick={() => onDelete(payment.id)}
          className="text-xs text-muted-foreground hover:text-destructive px-1"
          aria-label="Eliminar"
        >
          ×
        </button>
      </div>
    </div>
  )
}
