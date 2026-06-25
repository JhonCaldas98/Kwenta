'use client'
import { use, useState } from 'react'
import { useLoans } from '@/hooks/useLoans'
import { LoanCard } from '@/components/loans/LoanCard'
import { PaymentForm } from '@/components/loans/PaymentForm'
import { formatCurrency } from '@/lib/format'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { useRouter } from 'next/navigation'

export default function LoanDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { allLoans, loanPayments, loanContacts, updateLoan } = useLoans()
  const router = useRouter()
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)

  const loan     = allLoans.find((l) => l.id === id)
  const contact  = loanContacts.find((c) => loan != null && c.id === loan.contactId)
  const payments = loanPayments
    .filter((p) => p.loanId === id)
    .sort((a, b) => b.date - a.date)

  if (!loan) return <div className="p-6 text-muted-foreground">Préstamo no encontrado</div>

  async function handleClose() {
    if (!confirm('¿Marcar este préstamo como cerrado?')) return
    await updateLoan({ ...loan!, status: 'closed', closedAt: Date.now(), closedReason: 'Pagado', updatedAt: Date.now() })
    router.push('/loans')
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Detalle del préstamo</h1>
        {loan.status === 'active' && (
          <Button variant="outline" size="sm" onClick={handleClose}>
            Marcar como pagado
          </Button>
        )}
      </div>

      <LoanCard loan={loan} contact={contact} payments={payments} />

      {loan.note && (
        <p className="text-sm text-muted-foreground">
          <span className="font-medium">Nota:</span> {loan.note}
        </p>
      )}

      {loan.dueDate && (
        <p className="text-sm text-muted-foreground">
          <span className="font-medium">Fecha límite:</span>{' '}
          {format(new Date(loan.dueDate), 'd MMM yyyy', { locale: es })}
        </p>
      )}

      {loan.status === 'active' && (
        <>
          <Button onClick={() => setPaymentDialogOpen(true)}>+ Registrar pago</Button>
          <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Registrar pago</DialogTitle>
              </DialogHeader>
              <PaymentForm loanId={id} onSuccess={() => setPaymentDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </>
      )}

      {payments.length > 0 && (
        <>
          <Separator />
          <h2 className="text-lg font-semibold">Pagos registrados</h2>
          <div className="space-y-2">
            {payments.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between text-sm py-2 border-b border-border"
              >
                <div>
                  <p>{format(new Date(p.date), 'd MMM yyyy', { locale: es })}</p>
                  {p.note && <p className="text-xs text-muted-foreground">{p.note}</p>}
                </div>
                <p className="font-semibold text-green-400">
                  +{formatCurrency(p.amount, loan.currency)}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
