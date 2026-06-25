'use client'
import Link from 'next/link'
import { useLoans } from '@/hooks/useLoans'
import { LoanCard } from '@/components/loans/LoanCard'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

export default function LoansPage() {
  const { allLoans, loanPayments, loanContacts, loading } = useLoans()

  const active = allLoans.filter((l) => l.status === 'active')
  const closed = allLoans.filter((l) => l.status === 'closed')

  const getPayments = (loanId: string) => loanPayments.filter((p) => p.loanId === loanId)
  const getContact  = (contactId: string) => loanContacts.find((c) => c.id === contactId)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Préstamos</h1>
        <Link href="/loans/new">
          <Button size="sm">+ Nuevo</Button>
        </Link>
      </div>

      {loading ? (
        <p className="text-muted-foreground text-sm">Cargando...</p>
      ) : (
        <>
          {active.length === 0 ? (
            <p className="text-muted-foreground text-sm">Sin préstamos activos</p>
          ) : (
            <div className="space-y-3">
              {active.map((loan) => (
                <LoanCard
                  key={loan.id}
                  loan={loan}
                  contact={getContact(loan.contactId)}
                  payments={getPayments(loan.id)}
                />
              ))}
            </div>
          )}

          {closed.length > 0 && (
            <>
              <Separator />
              <h2 className="text-base font-medium text-muted-foreground">Cerrados</h2>
              <div className="space-y-3">
                {closed.map((loan) => (
                  <LoanCard
                    key={loan.id}
                    loan={loan}
                    contact={getContact(loan.contactId)}
                    payments={getPayments(loan.id)}
                  />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
