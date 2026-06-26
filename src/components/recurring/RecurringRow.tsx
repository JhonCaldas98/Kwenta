'use client'
import { formatCurrency } from '@/lib/format'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { RecurringPayment, Category, Account } from '@/types'
import { Bell, RotateCcw, Check, X } from 'lucide-react'
import { getCategoryEmoji } from '@/lib/categoryIcon'

const FREQ_LABEL: Record<string, string> = {
  daily: 'Diario', weekly: 'Semanal', biweekly: 'Quincenal',
  monthly: 'Mensual', quarterly: 'Trimestral', yearly: 'Anual',
}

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
  const now       = Date.now()
  const isOverdue = !isPaid && payment.nextDueDate != null && payment.nextDueDate < now
  const isToday   = !isPaid && !isOverdue && payment.nextDueDate != null && payment.nextDueDate - now < 86_400_000

  const statusColor = isOverdue ? '#EF4444' : isToday ? '#F59E0B' : '#64748B'
  const statusText  = isPaid
    ? 'Pagado'
    : isOverdue
    ? 'Vencido'
    : isToday
    ? 'Hoy'
    : payment.nextDueDate
    ? format(new Date(payment.nextDueDate), 'd MMM', { locale: es })
    : '—'

  return (
    <div
      className="flex items-center gap-3 px-4 sm:px-5 py-3.5 transition-all"
      style={{
        opacity: isPaid ? 0.6 : 1,
        background: isOverdue && !isPaid ? 'rgba(239,68,68,0.05)' : 'transparent',
      }}
    >
      {/* Icon */}
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm"
        style={{ background: (category?.color ?? '#6366F1') + '20', color: category?.color ?? '#6366F1' }}
      >
        {getCategoryEmoji(category?.icon) ?? <Bell className="h-4 w-4" />}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground truncate">
          {payment.note ?? category?.name ?? 'Pago recurrente'}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {FREQ_LABEL[payment.frequency] ?? payment.frequency}
          {account ? ` · ${account.name}` : ''}
        </p>
      </div>

      {/* Amount + status + actions */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="text-right">
          <p className="text-sm font-extrabold text-foreground">
            {formatCurrency(payment.amount, account?.currency ?? 'COP')}
          </p>
          <span className="text-[10px] font-bold" style={{ color: statusColor }}>
            {statusText}
          </span>
        </div>

        {isPaid ? (
          <button
            onClick={() => onUndo(payment.id)}
            className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:brightness-110"
            style={{ background: 'rgba(255,255,255,0.06)' }}
            title="Deshacer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        ) : (
          <button
            onClick={() => onPay(payment.id)}
            className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:brightness-110"
            style={{ background: 'rgba(34,197,94,0.15)' }}
            title="Marcar como pagado"
          >
            <Check className="h-3.5 w-3.5 text-green-400" />
          </button>
        )}

        <button
          onClick={() => onDelete(payment.id)}
          className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:brightness-110"
          style={{ background: 'rgba(239,68,68,0.10)' }}
          title="Eliminar"
        >
          <X className="h-3.5 w-3.5 text-red-400" />
        </button>
      </div>
    </div>
  )
}
