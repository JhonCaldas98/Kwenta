'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { formatCurrency } from '@/lib/format'
import type { Loan } from '@/types'

function getInitials(name: string) {
  return name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('')
}

function truncate(text: string | null | undefined, max = 26): string {
  if (!text) return ''
  return text.length > max ? text.slice(0, max) + '…' : text
}

export interface ContactGroup {
  contactId:      string
  contactName:    string
  loans:          Loan[]
  lentAmount:     number
  borrowedAmount: number
  currency:       string
  isHistory?:     boolean
  statuses?:      string[]
}

function resolveStatusBadge(statuses: string[]): { text: string; color: string } {
  const unique = [...new Set(statuses)]
  if (unique.length === 1) {
    const s = unique[0]
    if (s === 'paid' || s === 'closed') return { text: 'Pagado', color: '#22C55E' }
    if (s === 'cancelled')              return { text: 'Condonado', color: '#F59E0B' }
  }
  return { text: 'Mixto', color: '#A78BFA' }
}

const SUB_LIMIT = 3

export function ContactLoanCard({ group }: { group: ContactGroup }) {
  const { contactName, loans, lentAmount, borrowedAmount, currency, isHistory, statuses = [] } = group
  const [showAll, setShowAll] = useState(false)

  const hasLent     = lentAmount > 0
  const hasBorrowed = borrowedAmount > 0

  const accentColor = isHistory
    ? '#334155'
    : hasLent && !hasBorrowed ? '#22C55E'
    : hasBorrowed && !hasLent ? '#EF4444'
    : '#818CF8'

  const avatarGradient = isHistory
    ? 'linear-gradient(135deg, #334155, #1E293B)'
    : hasLent && !hasBorrowed
    ? 'linear-gradient(135deg, #16a34a, #22C55E)'
    : hasBorrowed && !hasLent
    ? 'linear-gradient(135deg, #dc2626, #EF4444)'
    : 'linear-gradient(135deg, #6366F1, #4C1D95)'

  const statusBadge = isHistory ? resolveStatusBadge(statuses) : null
  const initials    = getInitials(contactName)
  const loanLabel   = loans.length === 1 ? '1 préstamo' : `${loans.length} préstamos`
  const singleNote  = loans.length === 1 ? truncate(loans[0].note) : ''
  const isSingle    = loans.length === 1

  const cardInner = (
    <div
      className="relative flex items-center gap-3.5 rounded-2xl px-4 py-3.5 transition-all duration-200 overflow-hidden hover:bg-white/[0.025]"
      style={{
        background: '#1E293B',
        border: '1px solid rgba(255,255,255,0.05)',
        cursor: isSingle ? 'pointer' : 'default',
      }}
    >
      {/* Accent left bar */}
      <div
        className="absolute left-0 inset-y-0 w-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        style={{ background: accentColor }}
      />

      {/* Avatar */}
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[12px] font-black text-white shadow-sm"
        style={{ background: avatarGradient }}
      >
        {initials}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-[14px] font-bold text-foreground truncate">{contactName}</p>
          {statusBadge && (
            <span
              className="shrink-0 rounded-md px-1.5 py-px text-[10px] font-bold"
              style={{ color: statusBadge.color, background: statusBadge.color + '22' }}
            >
              {statusBadge.text}
            </span>
          )}
        </div>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          {loanLabel}
          {singleNote && (
            <span style={{ color: '#475569' }}> · {singleNote}</span>
          )}
        </p>
      </div>

      {/* Amounts */}
      <div className="flex flex-col items-end gap-0.5 shrink-0">
        {hasLent && (
          <p className="text-[13px] font-extrabold leading-none" style={{ color: isHistory ? '#64748B' : '#22C55E' }}>
            +{formatCurrency(lentAmount, currency)}
          </p>
        )}
        {hasBorrowed && (
          <p className="text-[13px] font-extrabold leading-none" style={{ color: isHistory ? '#64748B' : '#EF4444' }}>
            -{formatCurrency(borrowedAmount, currency)}
          </p>
        )}
        {(hasLent || hasBorrowed) && (
          <p className="text-[10px] text-muted-foreground font-medium mt-0.5">
            {isHistory
              ? (hasLent && hasBorrowed ? 'mixto' : hasLent ? 'presté' : 'debía')
              : (hasLent && hasBorrowed ? 'mixto' : hasLent ? 'te debe' : 'le debes')}
          </p>
        )}
      </div>

      {isSingle && (
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/15 group-hover:text-white/30 group-hover:translate-x-0.5 transition-all" />
      )}
    </div>
  )

  return (
    <div className="group">
      {isSingle
        ? <Link href={`/loans/${loans[0].id}`}>{cardInner}</Link>
        : cardInner
      }

      {/* Sub-préstamos (múltiples del mismo contacto) */}
      {loans.length > 1 && (
        <div className="ml-[3.25rem] mt-1 space-y-px">
          {(showAll ? loans : loans.slice(0, SUB_LIMIT)).map((loan) => {
            const note = truncate(loan.note, 22)
            return (
              <Link key={loan.id} href={`/loans/${loan.id}`}>
                <div className="flex items-center justify-between rounded-xl px-3 py-2 text-xs transition-colors hover:bg-white/[0.04] cursor-pointer">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className="h-1 w-1 rounded-full shrink-0"
                      style={{ background: loan.type === 'lent' ? '#22C55E' : '#EF4444' }}
                    />
                    <span className="text-muted-foreground font-medium shrink-0">
                      {loan.type === 'lent' ? 'Presté' : 'Me prestaron'}
                    </span>
                    {note && (
                      <span style={{ color: '#475569', fontSize: '11px' }} className="truncate">
                        · {note}
                      </span>
                    )}
                  </div>
                  <span
                    className="font-bold shrink-0 ml-2 text-[12px]"
                    style={{ color: loan.type === 'lent' ? '#22C55E88' : '#EF444488' }}
                  >
                    {formatCurrency(loan.totalAmount, loan.currency)}
                  </span>
                </div>
              </Link>
            )
          })}

          {/* Ver más / Ver menos */}
          {loans.length > SUB_LIMIT && (
            <button
              onClick={(e) => { e.preventDefault(); setShowAll((v) => !v) }}
              className="w-full rounded-xl px-3 py-1.5 text-[11px] font-bold text-muted-foreground transition-colors hover:text-foreground hover:bg-white/[0.04]"
            >
              {showAll
                ? 'Ver menos ↑'
                : `Ver ${loans.length - SUB_LIMIT} más`}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
