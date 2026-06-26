'use client'
import Link from 'next/link'
import { useMemo } from 'react'
import { ArrowRight, Bell } from 'lucide-react'
import { getCategoryEmoji } from '@/lib/categoryIcon'
import { useRecurring } from '@/hooks/useRecurring'
import { useCategories } from '@/hooks/useCategories'
import { formatCurrency } from '@/lib/format'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

const FREQ_LABEL: Record<string, string> = {
  daily: 'Diario', weekly: 'Semanal', biweekly: 'Quincenal',
  monthly: 'Mensual', quarterly: 'Trimestral', yearly: 'Anual',
}

export function UpcomingPayments() {
  const { recurring } = useRecurring()
  const { categories } = useCategories()

  const upcoming = useMemo(() => {
    const now     = Date.now()
    const in7days = now + 7 * 24 * 60 * 60 * 1000

    return recurring
      .filter((r) => r.active && !r.paidAt && r.nextDueDate !== null && r.nextDueDate <= in7days)
      .sort((a, b) => (a.nextDueDate ?? 0) - (b.nextDueDate ?? 0))
      .slice(0, 4)
  }, [recurring])

  if (upcoming.length === 0) return null

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.05)' }}
    >
      <div className="flex items-center justify-between px-4 sm:px-5 pt-4 sm:pt-5 pb-3 sm:pb-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            Esta semana
          </p>
          <p className="text-base font-bold text-foreground mt-0.5">Próximos pagos</p>
        </div>
        <Link
          href="/recurring"
          className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          Ver todos <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="px-4 sm:px-5 pb-4 sm:pb-5 space-y-2">
        {upcoming.map((r) => {
          const cat       = categories.find((c) => c.id === r.categoryId)
          const now       = Date.now()
          const isOverdue = (r.nextDueDate ?? 0) < now
          const isToday   = !isOverdue && (r.nextDueDate ?? 0) - now < 86_400_000

          const statusColor = isOverdue ? '#EF4444' : isToday ? '#F59E0B' : '#64748B'
          const statusText  = isOverdue ? 'Vencido' : isToday ? 'Hoy' : format(new Date(r.nextDueDate!), 'd MMM', { locale: es })

          return (
            <div
              key={r.id}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5"
              style={{ background: 'rgba(0,0,0,0.15)' }}
            >
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm"
                style={{ background: '#334155' }}
              >
                {getCategoryEmoji(cat?.icon) ?? <Bell className="h-4 w-4 text-muted-foreground" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {r.note ?? cat?.name ?? 'Pago recurrente'}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {FREQ_LABEL[r.frequency] ?? r.frequency}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-extrabold text-foreground">
                  {formatCurrency(r.amount, 'COP')}
                </p>
                <span
                  className="text-[10px] font-bold"
                  style={{ color: statusColor }}
                >
                  {statusText}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
