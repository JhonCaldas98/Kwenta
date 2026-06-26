'use client'
import { formatCurrency } from '@/lib/format'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Calendar, CheckCircle2 } from 'lucide-react'
import type { Loan, LoanContact, LoanPayment } from '@/types'

interface Props {
  loan:     Loan
  contact:  LoanContact | undefined
  payments: LoanPayment[]
}

function getInitials(name: string) {
  return name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('')
}

export function LoanCard({ loan, contact, payments }: Props) {
  const paid      = payments.reduce((s, p) => s + p.amount, 0)
  const remaining = Math.max(loan.totalAmount - paid, 0)
  const pct       = Math.min((paid / loan.totalAmount) * 100, 100)
  const isLent    = loan.type === 'lent'
  const isClosed  = loan.status !== 'active'

  const accentColor  = isClosed ? '#475569' : isLent ? '#22C55E' : '#EF4444'
  const avatarGrad   = isClosed
    ? 'linear-gradient(135deg, #334155, #1E293B)'
    : isLent
    ? 'linear-gradient(135deg, #16a34a, #22C55E)'
    : 'linear-gradient(135deg, #dc2626, #EF4444)'

  const name    = contact?.name ?? 'Contacto eliminado'
  const initials = getInitials(name)

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background: '#1E293B',
        border: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* Accent bar top */}
      <div className="h-1 w-full" style={{ background: accentColor, opacity: isClosed ? 0.4 : 1 }} />

      <div className="p-5 space-y-5">
        {/* Contact row */}
        <div className="flex items-center gap-3">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-black text-white shadow-md"
            style={{ background: avatarGrad }}
          >
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-base font-bold text-foreground">{name}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span
                className="rounded-lg px-2 py-0.5 text-[11px] font-bold"
                style={{ color: accentColor, background: accentColor + '20' }}
              >
                {isClosed ? 'Cerrado' : isLent ? 'Presté' : 'Me prestaron'}
              </span>
              <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <Calendar className="h-3 w-3" />
                {format(new Date(loan.startDate), 'd MMM yyyy', { locale: es })}
              </div>
            </div>
          </div>
          {isClosed && <CheckCircle2 className="h-5 w-5 text-muted-foreground/50 shrink-0" />}
        </div>

        {/* Amounts */}
        <div className="grid grid-cols-3 gap-2">
          <div
            className="rounded-xl p-3 text-center"
            style={{ background: 'rgba(0,0,0,0.2)' }}
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Total</p>
            <p className="text-sm font-extrabold text-foreground">
              {formatCurrency(loan.totalAmount, loan.currency)}
            </p>
          </div>
          <div
            className="rounded-xl p-3 text-center"
            style={{ background: 'rgba(34,197,94,0.08)' }}
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Pagado</p>
            <p className="text-sm font-extrabold text-[#22C55E]">
              {formatCurrency(paid, loan.currency)}
            </p>
          </div>
          <div
            className="rounded-xl p-3 text-center"
            style={{ background: isClosed ? 'rgba(0,0,0,0.1)' : 'rgba(239,68,68,0.08)' }}
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Pendiente</p>
            <p
              className="text-sm font-extrabold"
              style={{ color: isClosed ? '#64748B' : '#EF4444' }}
            >
              {formatCurrency(remaining, loan.currency)}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="text-muted-foreground font-medium">Progreso</span>
            <span className="font-bold" style={{ color: accentColor }}>{Math.round(pct)}%</span>
          </div>
          <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(0,0,0,0.3)' }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${pct}%`,
                background: isClosed
                  ? 'linear-gradient(90deg, #475569, #64748B)'
                  : isLent
                  ? 'linear-gradient(90deg, #16a34a, #22C55E)'
                  : 'linear-gradient(90deg, #6366F1, #818CF8)',
              }}
            />
          </div>
        </div>

        {/* Due date */}
        {loan.dueDate && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            <span>Vence: {format(new Date(loan.dueDate), 'd MMM yyyy', { locale: es })}</span>
          </div>
        )}
      </div>
    </div>
  )
}
