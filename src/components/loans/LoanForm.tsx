'use client'
import { useState } from 'react'
import { nanoid } from 'nanoid'
import { useRouter } from 'next/navigation'
import { useLoans } from '@/hooks/useLoans'
import { useKwentaData } from '@/providers/FirestoreProvider'
import { AmountInput } from '@/components/shared/AmountInput'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { CURRENCIES } from '@/constants/currencies'
import type { Loan } from '@/types'

interface Props {
  onSuccess?: () => void
}

export function LoanForm({ onSuccess }: Props) {
  const { loanContacts, addLoan, addContact } = useLoans()
  const { uid } = useKwentaData()
  const router = useRouter()

  const [type, setType]                     = useState<'lent' | 'borrowed'>('lent')
  const [contactId, setContactId]           = useState('')
  const [newContactName, setNewContactName] = useState('')
  const [amount, setAmount]                 = useState('')
  const [currency, setCurrency]             = useState('COP')
  const [date, setDate]                     = useState(new Date().toISOString().split('T')[0])
  const [dueDate, setDueDate]               = useState('')
  const [note, setNote]                     = useState('')
  const [error, setError]                   = useState('')
  const [loading, setLoading]               = useState(false)
  const [creatingContact, setCreatingContact] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!amount || parseFloat(amount) <= 0) { setError('Ingresa un monto'); return }

    let resolvedContactId = contactId

    if (creatingContact) {
      if (!newContactName.trim()) { setError('Ingresa el nombre del contacto'); return }
      const now = Date.now()
      const contact = {
        id: nanoid(),
        userId: uid,
        name: newContactName.trim(),
        phone: null,
        email: null,
        note: null,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      }
      await addContact(contact)
      resolvedContactId = contact.id
    }

    if (!resolvedContactId) { setError('Selecciona un contacto'); return }

    setError('')
    setLoading(true)
    const now = Date.now()
    const loan: Loan = {
      id: nanoid(),
      userId: uid,
      contactId: resolvedContactId,
      type,
      totalAmount: parseFloat(amount),
      currency,
      exchangeRate: 1,
      startDate: new Date(date).getTime(),
      dueDate: dueDate ? new Date(dueDate).getTime() : null,
      status: 'active',
      note: note.trim() || null,
      notifyEnabled: 0,
      notifyDaysBefore: null,
      closedAt: null,
      closedReason: null,
      receiptUri: null,
      createdAt: now,
      updatedAt: now,
    }
    try {
      await addLoan(loan)
      onSuccess ? onSuccess() : router.push('/loans')
    } catch {
      setError('Error al guardar el préstamo')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      <div className="space-y-2">
        <Label>Tipo</Label>
        <Select value={type} onValueChange={(v) => { if (v != null) setType(v as 'lent' | 'borrowed') }}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="lent">Presté dinero</SelectItem>
            <SelectItem value="borrowed">Me prestaron dinero</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Contacto</Label>
        {!creatingContact ? (
          <div className="space-y-1">
            <Select value={contactId} onValueChange={(v) => { if (v != null) setContactId(v) }}>
              <SelectTrigger><SelectValue placeholder="Seleccionar contacto" /></SelectTrigger>
              <SelectContent>
                {loanContacts.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <button
              type="button"
              className="text-xs text-primary hover:underline"
              onClick={() => setCreatingContact(true)}
            >
              + Crear nuevo contacto
            </button>
          </div>
        ) : (
          <div className="space-y-1">
            <Input
              value={newContactName}
              onChange={(e) => setNewContactName(e.target.value)}
              placeholder="Nombre del contacto"
            />
            <button
              type="button"
              className="text-xs text-muted-foreground hover:underline"
              onClick={() => setCreatingContact(false)}
            >
              ← Usar contacto existente
            </button>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label>Monto</Label>
        <AmountInput value={amount} onChange={setAmount} />
      </div>

      <div className="space-y-2">
        <Label>Moneda</Label>
        <Select value={currency} onValueChange={(v) => { if (v != null) setCurrency(v) }}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {CURRENCIES.map((c) => (
              <SelectItem key={c.code} value={c.code}>{c.code} — {c.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Fecha</Label>
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      <div className="space-y-2">
        <Label>Fecha límite (opcional)</Label>
        <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </div>

      <div className="space-y-2">
        <Label>Nota (opcional)</Label>
        <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Para qué fue..." />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? 'Guardando...' : 'Guardar préstamo'}
        </Button>
        <Button type="button" variant="outline" onClick={() => onSuccess ? onSuccess() : router.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
