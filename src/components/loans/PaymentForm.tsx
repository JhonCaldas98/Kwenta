'use client'
import { useRef, useState } from 'react'
import { nanoid } from 'nanoid'
import { toast } from 'sonner'
import { Camera, X, ImageIcon, Loader2 } from 'lucide-react'
import { useLoans } from '@/hooks/useLoans'
import { useKwentaData } from '@/providers/FirestoreProvider'
import { uploadReceipt } from '@/lib/uploadReceipt'
import { AmountInput } from '@/components/shared/AmountInput'
import { Input } from '@/components/ui/input'
import { formatCurrency } from '@/lib/format'
import type { LoanPayment } from '@/types'

const MAX_BALANCE = 999_999_999
const FIELD_LABEL = 'block mb-1.5 text-[11px] font-bold uppercase tracking-widest text-muted-foreground'

interface Props {
  loanId:       string
  onSuccess:    () => void
  initialData?: LoanPayment
}

export function PaymentForm({ loanId, onSuccess, initialData }: Props) {
  const { addPayment, updatePayment, updateLoan, allLoans, loanPayments } = useLoans()
  const { uid } = useKwentaData()
  const fileRef = useRef<HTMLInputElement>(null)

  const isEdit = !!initialData?.id

  // Compute balance for validation
  const loan = allLoans.find((l) => l.id === loanId)
  const paidSoFar = loanPayments
    .filter((p) => p.loanId === loanId)
    .reduce((s, p) => s + p.amount, 0)
  // In edit mode: the payment being replaced is already counted in paidSoFar, so add it back
  const pendingBalance = loan
    ? Math.max(0, loan.totalAmount - paidSoFar + (isEdit ? (initialData!.amount) : 0))
    : Infinity

  const [amount,      setAmount]      = useState(initialData?.amount?.toString() ?? '')
  const [date,        setDate]        = useState(
    initialData?.date
      ? new Date(initialData.date).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0]
  )
  const [note,        setNote]        = useState(initialData?.note ?? '')
  const [file,        setFile]        = useState<File | null>(null)
  const [preview,     setPreview]     = useState<string | null>(null)
  const [existingUri, setExistingUri] = useState<string | null>(initialData?.receiptUri ?? null)
  const [uploading,   setUploading]   = useState(false)
  const [error,       setError]       = useState('')
  const [loading,     setLoading]     = useState(false)

  const parsedAmount   = parseFloat(amount) || 0
  const isOverpayment  = parsedAmount > pendingBalance + 0.005 && pendingBalance > 0 && pendingBalance < Infinity

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0]
    if (!selected) return
    if (!selected.type.startsWith('image/')) { toast.error('Solo se permiten imágenes'); return }
    if (selected.size > 10 * 1024 * 1024)   { toast.error('La imagen no puede superar 10 MB'); return }
    setFile(selected)
    setPreview(URL.createObjectURL(selected))
    setExistingUri(null)
  }

  function removeFile() {
    setFile(null)
    setPreview(null)
    setExistingUri(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsed = parseFloat(amount)
    if (!amount || parsed <= 0)        { setError('Ingresa un monto válido'); return }
    if (parsed > MAX_BALANCE)          { setError(`El monto no puede superar ${formatCurrency(MAX_BALANCE, loan?.currency ?? 'COP')}`); return }
    if (parsed > pendingBalance + 0.005) { setError('El monto supera el saldo pendiente. Ajusta el monto o usa el botón de abajo.'); return }
    setError('')
    setLoading(true)

    let receiptUri: string | null = existingUri

    if (file) {
      setUploading(true)
      try {
        const paymentId = initialData?.id ?? nanoid()
        receiptUri = await uploadReceipt(uid, paymentId, file)
      } catch (err) {
        console.error('[PaymentForm] upload error:', err)
        const msg = err instanceof Error ? err.message : 'Error desconocido'
        toast.error(`No se pudo subir el comprobante: ${msg}`)
        setLoading(false)
        setUploading(false)
        return
      } finally {
        setUploading(false)
      }
    }

    const now = Date.now()
    const payment: LoanPayment = {
      id:                  initialData?.id ?? nanoid(),
      loanId,
      amount:              parsed,
      date:                new Date(date).getTime(),
      note:                note.trim() || null,
      linkedTransactionId: initialData?.linkedTransactionId ?? null,
      receiptUri,
      createdAt:           initialData?.createdAt ?? now,
    }

    try {
      if (isEdit) await updatePayment(payment)
      else        await addPayment(payment)

      // Auto-close / auto-reopen based on new total
      if (loan) {
        const tol    = 0.005
        const newPaid = isEdit
          ? paidSoFar - initialData!.amount + parsed
          : paidSoFar + parsed

        if (newPaid >= loan.totalAmount - tol && loan.status === 'active') {
          await updateLoan({ ...loan, status: 'paid', closedAt: now, closedReason: 'Pagado', updatedAt: now })
          toast.success('¡Préstamo pagado en su totalidad!')
          onSuccess()
          return
        }

        if (isEdit && loan.status !== 'active' && newPaid < loan.totalAmount - tol) {
          await updateLoan({ ...loan, status: 'active', closedAt: null, closedReason: null, updatedAt: now })
          toast.success('Abono actualizado · Préstamo reactivado')
          onSuccess()
          return
        }
      }

      toast.success(isEdit ? 'Abono actualizado' : 'Abono registrado')
      onSuccess()
    } catch {
      setError('Error al guardar el pago')
    } finally {
      setLoading(false)
    }
  }

  const activeReceipt = preview ?? existingUri

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-1">
      {/* Monto + Fecha */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={FIELD_LABEL}>Monto</label>
          <AmountInput value={amount} onChange={setAmount} />
        </div>
        <div>
          <label className={FIELD_LABEL}>Fecha</label>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-10 bg-black/20 border-white/10 focus:border-primary/50"
          />
        </div>
      </div>

      {/* Saldo pendiente + overpayment warning */}
      {loan && pendingBalance < loan.totalAmount && (
        <div
          className="flex items-center justify-between rounded-xl px-3 py-2.5"
          style={{
            background: isOverpayment ? 'rgba(239,68,68,0.10)' : 'rgba(99,102,241,0.08)',
            border: isOverpayment ? '1px solid rgba(239,68,68,0.30)' : '1px solid rgba(99,102,241,0.20)',
          }}
        >
          <p className="text-[11px] text-muted-foreground">
            Saldo pendiente:{' '}
            <span className={isOverpayment ? 'font-bold text-red-400' : 'font-bold text-foreground'}>
              {formatCurrency(pendingBalance, loan.currency)}
            </span>
          </p>
          {isOverpayment && pendingBalance > 0 && (
            <button
              type="button"
              onClick={() => { setAmount(String(pendingBalance)); setError('') }}
              className="text-[11px] font-bold text-primary hover:underline whitespace-nowrap ml-3"
            >
              Usar este monto
            </button>
          )}
        </div>
      )}

      {/* Nota */}
      <div>
        <label className={FIELD_LABEL}>Nota (opcional)</label>
        <Input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={90}
          placeholder="¿Para qué fue el pago?"
          className="h-10 bg-black/20 border-white/10 focus:border-primary/50"
        />
      </div>

      {/* Comprobante */}
      <div>
        <label className={FIELD_LABEL}>Comprobante (opcional)</label>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {activeReceipt ? (
          <div className="relative rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
            {activeReceipt.startsWith('file://') ? (
              <div
                className="flex flex-col items-center justify-center gap-2 py-8 text-center"
                style={{ background: 'rgba(0,0,0,0.3)' }}
              >
                <ImageIcon className="h-8 w-8 text-muted-foreground opacity-40" />
                <p className="text-xs text-muted-foreground">Comprobante del móvil · solo visible en la app</p>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeReceipt}
                alt="Comprobante"
                className="w-full max-h-52 object-contain"
                style={{ background: 'rgba(0,0,0,0.3)' }}
              />
            )}
            <div className="absolute inset-0 flex items-start justify-between p-2 pointer-events-none">
              <span
                className="pointer-events-auto flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold text-white cursor-pointer"
                style={{ background: 'rgba(0,0,0,0.6)' }}
                onClick={() => fileRef.current?.click()}
              >
                <Camera className="h-3 w-3" /> Cambiar
              </span>
              <button
                type="button"
                onClick={removeFile}
                className="pointer-events-auto flex h-6 w-6 items-center justify-center rounded-xl"
                style={{ background: 'rgba(239,68,68,0.8)' }}
              >
                <X className="h-3.5 w-3.5 text-white" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold text-muted-foreground transition-all hover:text-foreground hover:brightness-110"
            style={{ border: '1px dashed rgba(255,255,255,0.12)', background: 'rgba(0,0,0,0.15)' }}
          >
            <ImageIcon className="h-4 w-4" />
            Agregar comprobante
          </button>
        )}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {uploading && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Procesando imagen...
        </div>
      )}

      {/* Botones */}
      <div className="flex gap-2.5 pt-1">
        <button
          type="submit"
          disabled={loading || isOverpayment}
          className="flex-1 rounded-xl py-2.5 text-sm font-bold text-white transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
          style={{ background: 'linear-gradient(135deg, #22C55E, #16a34a)' }}
        >
          {loading ? 'Guardando...' : isEdit ? 'Actualizar pago' : 'Registrar pago'}
        </button>
        <button
          type="button"
          onClick={onSuccess}
          className="rounded-xl px-5 py-2.5 text-sm font-bold text-muted-foreground transition-colors hover:text-foreground hover:bg-white/[0.06]"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
