'use client'
import { use, useState } from 'react'
import { ArrowLeft, Plus, CheckCheck, Pencil, Trash2, ImageIcon, X, HandHeart } from 'lucide-react'
import { useLoans } from '@/hooks/useLoans'
import { LoanCard } from '@/components/loans/LoanCard'
import { PaymentForm } from '@/components/loans/PaymentForm'
import { formatCurrency } from '@/lib/format'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useRouter } from 'next/navigation'
import type { LoanPayment } from '@/types'

export default function LoanDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { allLoans, loanPayments, loanContacts, updateLoan, removePayment } = useLoans()
  const router = useRouter()

  const [paymentOpen,    setPaymentOpen]    = useState(false)
  const [editingPayment, setEditingPayment] = useState<LoanPayment | null>(null)
  const [receiptUrl,     setReceiptUrl]     = useState<string | null>(null)
  const [closeOpen,      setCloseOpen]      = useState(false)
  const [closing,        setClosing]        = useState(false)

  const loan     = allLoans.find((l) => l.id === id)
  const contact  = loanContacts.find((c) => loan != null && c.id === loan.contactId)
  const payments = loanPayments.filter((p) => p.loanId === id).sort((a, b) => b.date - a.date)

  if (!loan) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <p className="text-muted-foreground">Préstamo no encontrado</p>
      </div>
    )
  }

  async function handleClose(reason: 'pagado' | 'condonado') {
    setClosing(true)
    try {
      const now = Date.now()
      const status = reason === 'pagado' ? 'paid' : 'cancelled'
      await updateLoan({
        ...loan!,
        status,
        closedAt: now,
        closedReason: reason === 'pagado' ? 'Pagado' : 'Condonado',
        updatedAt: now,
      })
      router.push('/loans')
    } finally {
      setClosing(false)
      setCloseOpen(false)
    }
  }

  async function handleDeletePayment(payment: LoanPayment) {
    if (!confirm(`¿Eliminar el pago de ${formatCurrency(payment.amount, loan!.currency)} del ${format(new Date(payment.date), 'd MMM yyyy', { locale: es })}?`)) return
    await removePayment(payment.id)
  }

  const isActive = loan.status === 'active'
  const isLent   = loan.type === 'lent'

  return (
    <div className="min-h-full">
      {/* Header sticky */}
      <div
        className="sticky top-0 z-10 flex items-center gap-3 px-4 sm:px-6 py-4 border-b border-white/[0.06]"
        style={{ background: '#0F172A' }}
      >
        <button
          onClick={() => router.push('/loans')}
          className="flex h-8 w-8 items-center justify-center rounded-xl transition-colors hover:bg-white/[0.08]"
        >
          <ArrowLeft className="h-4 w-4 text-muted-foreground" />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-[15px] font-bold text-foreground truncate">
            {contact?.name ?? 'Contacto eliminado'}
          </h1>
          <p className="text-xs text-muted-foreground">
            {isLent ? 'Dinero prestado' : 'Dinero recibido'}
          </p>
        </div>
        {isActive && (
          <button
            onClick={() => setCloseOpen(true)}
            className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-bold text-white/80 transition-colors hover:text-white hover:bg-white/[0.08]"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Cerrar
          </button>
        )}
      </div>

      <div className="px-4 sm:px-6 py-4 sm:py-5 space-y-5 max-w-2xl mx-auto">
        {/* Loan card */}
        <LoanCard loan={loan} contact={contact} payments={payments} />

        {/* Note */}
        {loan.note && (
          <div
            className="rounded-2xl px-4 py-3"
            style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.05)' }}
          >
            <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Nota</p>
            <p className="text-sm text-foreground">{loan.note}</p>
          </div>
        )}

        {/* CTA registrar pago */}
        {isActive && (
          <button
            onClick={() => { setEditingPayment(null); setPaymentOpen(true) }}
            className="flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold text-white transition-all hover:brightness-110 active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
          >
            <Plus className="h-4 w-4" />
            Registrar pago
          </button>
        )}

        {/* Historial de pagos */}
        {payments.length > 0 && (
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-3">
              Historial de pagos
            </p>
            <div
              className="rounded-2xl overflow-hidden"
              style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              {payments.map((p, i) => (
                <div
                  key={p.id}
                  className="group flex items-center gap-3 px-4 sm:px-5 py-3.5"
                  style={{ borderTop: i > 0 ? '1px solid rgba(255,255,255,0.04)' : undefined }}
                >
                  {/* Icon */}
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-green-400"
                    style={{ background: 'rgba(34,197,94,0.12)' }}
                  >
                    <span className="text-sm font-black">+</span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-extrabold text-[#22C55E]">
                      +{formatCurrency(p.amount, loan.currency)}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(p.date), "d 'de' MMM yyyy", { locale: es })}
                      </p>
                      {p.note && (
                        <p className="text-xs text-muted-foreground truncate">· {p.note}</p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Comprobante */}
                    {p.receiptUri && (
                      <button
                        onClick={() => setReceiptUrl(p.receiptUri!)}
                        className="flex h-8 w-8 items-center justify-center rounded-xl transition-colors hover:brightness-110"
                        style={{ background: 'rgba(99,102,241,0.15)' }}
                        title="Ver comprobante"
                      >
                        <ImageIcon className="h-3.5 w-3.5 text-primary" />
                      </button>
                    )}

                    {/* Editar — visible en hover */}
                    {isActive && (
                      <>
                        <button
                          onClick={() => { setEditingPayment(p); setPaymentOpen(true) }}
                          className="flex h-8 w-8 items-center justify-center rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:brightness-110"
                          style={{ background: 'rgba(255,255,255,0.06)' }}
                          title="Editar pago"
                        >
                          <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                        <button
                          onClick={() => handleDeletePayment(p)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:brightness-110"
                          style={{ background: 'rgba(239,68,68,0.12)' }}
                          title="Eliminar pago"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-400" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Dialog registrar / editar pago */}
      <Dialog
        open={paymentOpen}
        onOpenChange={(open) => { setPaymentOpen(open); if (!open) setEditingPayment(null) }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingPayment ? 'Editar pago' : 'Registrar pago'}</DialogTitle>
          </DialogHeader>
          <PaymentForm
            key={editingPayment?.id ?? 'new'}
            loanId={id}
            initialData={editingPayment ?? undefined}
            onSuccess={() => { setPaymentOpen(false); setEditingPayment(null) }}
          />
        </DialogContent>
      </Dialog>

      {/* Dialog cerrar préstamo */}
      <Dialog open={closeOpen} onOpenChange={(open) => { if (!closing) setCloseOpen(open) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cerrar préstamo</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mb-4">
            ¿Cómo se cerró este préstamo?
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleClose('pagado')}
              disabled={closing}
              className="flex flex-col items-center gap-2.5 rounded-2xl p-4 text-center transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
              style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)' }}
            >
              <CheckCheck className="h-6 w-6 text-green-400" />
              <div>
                <p className="text-sm font-bold text-green-400">Pagado</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Se saldó la deuda</p>
              </div>
            </button>
            <button
              onClick={() => handleClose('condonado')}
              disabled={closing}
              className="flex flex-col items-center gap-2.5 rounded-2xl p-4 text-center transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
              style={{ background: 'rgba(245,158,11,0.10)', border: '1px solid rgba(245,158,11,0.25)' }}
            >
              <HandHeart className="h-6 w-6 text-amber-400" />
              <div>
                <p className="text-sm font-bold text-amber-400">Condonado</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Se perdonó la deuda</p>
              </div>
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog ver comprobante */}
      <Dialog open={!!receiptUrl} onOpenChange={(open) => { if (!open) setReceiptUrl(null) }}>
        <DialogContent className="max-w-lg p-0 overflow-hidden rounded-2xl">
          <div className="relative">
            <button
              onClick={() => setReceiptUrl(null)}
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-xl"
              style={{ background: 'rgba(0,0,0,0.6)' }}
            >
              <X className="h-4 w-4 text-white" />
            </button>
            {receiptUrl && (
              receiptUrl.startsWith('file://') ? (
                <div
                  className="flex flex-col items-center justify-center gap-3 px-8 py-14 text-center"
                  style={{ background: '#0F172A' }}
                >
                  <ImageIcon className="h-10 w-10 text-muted-foreground opacity-40" />
                  <p className="text-sm font-semibold text-muted-foreground">Comprobante subido desde el móvil</p>
                  <p className="text-xs text-muted-foreground opacity-60">Solo disponible en la app</p>
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={receiptUrl}
                  alt="Comprobante de pago"
                  className="w-full max-h-[80vh] object-contain"
                  style={{ background: '#0F172A' }}
                />
              )
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
