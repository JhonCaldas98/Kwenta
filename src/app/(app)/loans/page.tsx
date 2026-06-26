'use client'
import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { useLoans } from '@/hooks/useLoans'
import { ContactLoanCard, type ContactGroup } from '@/components/loans/ContactLoanCard'
import { cn } from '@/lib/utils'
import { formatCurrency } from '@/lib/format'

type Tab = 'active' | 'history'

export default function LoansPage() {
  const [tab, setTab] = useState<Tab>('active')
  const { allLoans, loanPayments, loanContacts, loading } = useLoans()

  const { activeGroups, historyGroups, lentTotal, borrowedTotal } = useMemo(() => {
    const activeLoans = allLoans.filter((l) => l.status === 'active')
    const closedLoans = allLoans.filter((l) => l.status !== 'active')

    const getPaid       = (loanId: string) =>
      loanPayments.filter((p) => p.loanId === loanId).reduce((s, p) => s + p.amount, 0)
    const getContactName = (id: string) =>
      loanContacts.find((c) => c.id === id)?.name ?? 'Contacto eliminado'

    const activeMap = new Map<string, ContactGroup>()
    for (const loan of activeLoans) {
      const paid    = getPaid(loan.id)
      const pending = Math.max(loan.totalAmount - paid, 0)
      const g = activeMap.get(loan.contactId) ?? {
        contactId: loan.contactId, contactName: getContactName(loan.contactId),
        loans: [], lentAmount: 0, borrowedAmount: 0, currency: loan.currency,
      }
      g.loans.push(loan)
      if (loan.type === 'lent') g.lentAmount += pending
      else g.borrowedAmount += pending
      activeMap.set(loan.contactId, g)
    }
    const activeGroups   = Array.from(activeMap.values()).sort(
      (a, b) => (b.lentAmount + b.borrowedAmount) - (a.lentAmount + a.borrowedAmount),
    )
    const lentTotal     = activeGroups.reduce((s, g) => s + g.lentAmount, 0)
    const borrowedTotal = activeGroups.reduce((s, g) => s + g.borrowedAmount, 0)

    const historyMap = new Map<string, ContactGroup>()
    for (const loan of closedLoans) {
      const g = historyMap.get(loan.contactId) ?? {
        contactId: loan.contactId, contactName: getContactName(loan.contactId),
        loans: [], lentAmount: 0, borrowedAmount: 0, currency: loan.currency,
        isHistory: true, statuses: [] as string[],
      }
      g.loans.push(loan)
      if (loan.type === 'lent') g.lentAmount += loan.totalAmount
      else g.borrowedAmount += loan.totalAmount
      if (!g.statuses!.includes(loan.status)) g.statuses!.push(loan.status)
      historyMap.set(loan.contactId, g)
    }
    const historyGroups = Array.from(historyMap.values()).sort(
      (a, b) => (b.lentAmount + b.borrowedAmount) - (a.lentAmount + a.borrowedAmount),
    )
    return { activeGroups, historyGroups, lentTotal, borrowedTotal }
  }, [allLoans, loanPayments, loanContacts])

  const grandTotal  = lentTotal + borrowedTotal
  const lentPct     = grandTotal > 0 ? (lentTotal / grandTotal) * 100 : 50
  const borrowPct   = grandTotal > 0 ? (borrowedTotal / grandTotal) * 100 : 50
  const netBalance  = lentTotal - borrowedTotal
  const netPositive = netBalance >= 0

  return (
    <div className="min-h-full">
      {/* ── Header ──────────────────────────────────────────────── */}
      <div
        className="sticky top-0 z-10 px-4 sm:px-6 pt-5 pb-4"
        style={{ background: '#0F172A', borderBottom: '1px solid rgba(255,255,255,0.04)' }}
      >
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-extrabold tracking-tight text-white">Préstamos</h1>
          <Link href="/loans/new">
            <button
              className="flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] font-bold text-white transition-all hover:brightness-110 active:scale-95"
              style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
            >
              <Plus className="h-3.5 w-3.5" />
              Nuevo
            </button>
          </Link>
        </div>

        {/* ── Resumen compacto ─────────────────────────────────── */}
        <div
          className="rounded-2xl p-4"
          style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          {grandTotal > 0 ? (
            <>
              {/* Net balance */}
              <div className="flex items-baseline justify-between mb-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-0.5">
                    Balance neto
                  </p>
                  <p
                    className="text-2xl font-black leading-none"
                    style={{ color: netPositive ? '#22C55E' : '#EF4444' }}
                  >
                    {netPositive ? '+' : '-'}
                    {formatCurrency(Math.abs(netBalance), 'COP')}
                  </p>
                </div>
                <span
                  className="rounded-full px-2.5 py-1 text-[10px] font-bold"
                  style={{
                    background: netPositive ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)',
                    color: netPositive ? '#22C55E' : '#EF4444',
                  }}
                >
                  {netPositive ? 'A tu favor' : 'En contra'}
                </span>
              </div>

              {/* Te deben / Debes pills */}
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div
                  className="rounded-xl px-3 py-2.5"
                  style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.12)' }}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-green-400" />
                    <p className="text-[10px] font-bold uppercase tracking-widest text-green-400/80">Te deben</p>
                  </div>
                  <p className="text-[15px] font-black text-green-400 leading-none">
                    {formatCurrency(lentTotal, 'COP')}
                  </p>
                </div>
                <div
                  className="rounded-xl px-3 py-2.5"
                  style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.12)' }}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-red-400" />
                    <p className="text-[10px] font-bold uppercase tracking-widest text-red-400/80">Debes</p>
                  </div>
                  <p className="text-[15px] font-black text-red-400 leading-none">
                    {formatCurrency(borrowedTotal, 'COP')}
                  </p>
                </div>
              </div>

              {/* Proporción */}
              <div>
                <div
                  className="flex h-1.5 rounded-full overflow-hidden"
                  style={{ background: 'rgba(0,0,0,0.3)' }}
                >
                  <div
                    className="h-full bg-green-400 transition-all duration-700"
                    style={{ width: `${lentPct}%` }}
                  />
                  <div
                    className="h-full bg-red-400 transition-all duration-700"
                    style={{ width: `${borrowPct}%` }}
                  />
                </div>
                <div className="flex justify-between mt-1.5">
                  <span className="text-[10px] font-semibold" style={{ color: 'rgba(34,197,94,0.6)' }}>
                    {Math.round(lentPct)}% a cobrar
                  </span>
                  <span className="text-[10px] font-semibold" style={{ color: 'rgba(239,68,68,0.6)' }}>
                    {Math.round(borrowPct)}% a pagar
                  </span>
                </div>
              </div>
            </>
          ) : (
            <p className="text-xs text-muted-foreground text-center py-1">
              Sin préstamos activos — el resumen aparecerá aquí
            </p>
          )}
        </div>
      </div>

      {/* ── Body ────────────────────────────────────────────────── */}
      <div className="px-4 sm:px-6 py-4 sm:py-5 space-y-3 max-w-3xl mx-auto">
        {/* Tabs */}
        <div
          className="flex rounded-2xl p-1 gap-1"
          style={{ background: '#1E293B' }}
        >
          {(['active', 'history'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-200',
                tab === t ? 'text-white' : 'text-muted-foreground hover:text-white/70',
              )}
              style={tab === t ? { background: 'linear-gradient(135deg, #6366F1, #4C1D95)' } : undefined}
            >
              {t === 'active'
                ? `Activos${activeGroups.length > 0 ? ` · ${activeGroups.length}` : ''}`
                : 'Historial'}
            </button>
          ))}
        </div>

        {/* Lista */}
        {loading ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-[72px] rounded-2xl animate-pulse" style={{ background: '#1E293B' }} />
            ))}
          </div>
        ) : tab === 'active' ? (
          activeGroups.length === 0 ? (
            <EmptyState
              emoji="🤝"
              title="Sin préstamos activos"
              subtitle={<>Toca <strong>+ Nuevo</strong> para registrar uno</>}
            />
          ) : (
            <div className="space-y-2">
              {activeGroups.map((g) => <ContactLoanCard key={g.contactId} group={g} />)}
            </div>
          )
        ) : (
          historyGroups.length === 0 ? (
            <EmptyState
              emoji="✅"
              title="Sin historial aún"
              subtitle="Los préstamos cerrados aparecerán aquí"
            />
          ) : (
            <div className="space-y-2">
              {historyGroups.map((g) => (
                <ContactLoanCard key={g.contactId} group={{ ...g, isHistory: true }} />
              ))}
            </div>
          )
        )}
      </div>
    </div>
  )
}

function EmptyState({
  emoji,
  title,
  subtitle,
}: {
  emoji: string
  title: string
  subtitle: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <div
        className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl text-xl"
        style={{ background: 'rgba(99,102,241,0.10)' }}
      >
        {emoji}
      </div>
      <p className="font-semibold text-foreground text-sm">{title}</p>
      <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
    </div>
  )
}


