'use client'
import { useState } from 'react'
import { nanoid } from 'nanoid'
import { useLoans } from '@/hooks/useLoans'
import { AmountInput } from '@/components/shared/AmountInput'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { LoanPayment } from '@/types'

interface Props {
  loanId:    string
  onSuccess: () => void
}

export function PaymentForm({ loanId, onSuccess }: Props) {
  const { addPayment } = useLoans()
  const [amount, setAmount]   = useState('')
  const [date, setDate]       = useState(new Date().toISOString().split('T')[0])
  const [note, setNote]       = useState('')
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!amount || parseFloat(amount) <= 0) { setError('Ingresa un monto'); return }
    setError('')
    setLoading(true)
    const now = Date.now()
    const payment: LoanPayment = {
      id: nanoid(),
      loanId,
      amount: parseFloat(amount),
      date: new Date(date).getTime(),
      note: note.trim() || null,
      linkedTransactionId: null,
      receiptUri: null,
      createdAt: now,
    }
    try {
      await addPayment(payment)
      onSuccess()
    } catch {
      setError('Error al registrar el pago')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1">
        <Label>Monto pagado</Label>
        <AmountInput value={amount} onChange={setAmount} />
      </div>
      <div className="space-y-1">
        <Label>Fecha</Label>
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label>Nota (opcional)</Label>
        <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="..." />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={loading} size="sm">
          {loading ? 'Guardando...' : 'Registrar pago'}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onSuccess}>Cancelar</Button>
      </div>
    </form>
  )
}
