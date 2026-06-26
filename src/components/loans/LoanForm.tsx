'use client'
import { useState } from 'react'
import { nanoid } from 'nanoid'
import { useRouter } from 'next/navigation'
import { useLoans } from '@/hooks/useLoans'
import { useKwentaData } from '@/providers/FirestoreProvider'
import { AmountInput } from '@/components/shared/AmountInput'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { CURRENCIES } from '@/constants/currencies'
import { cn } from '@/lib/utils'
import type { Loan } from '@/types'

interface Props {
  onSuccess?: () => void
}

export function LoanForm({ onSuccess }: Props) {
  const { loanContacts, addLoan, addContact } = useLoans()
  const { uid } = useKwentaData()
  const router  = useRouter()

  const [type, setType]                       = useState<'lent' | 'borrowed'>('lent')
  const [contactId, setContactId]             = useState('')
  const [newContactName, setNewContactName]   = useState('')
  const [amount, setAmount]                   = useState('')
  const [currency, setCurrency]               = useState('COP')
  const [date, setDate]                       = useState(new Date().toISOString().split('T')[0])
  const [dueDate, setDueDate]                 = useState('')
  const [note, setNote]                       = useState('')
  const [error, setError]                     = useState('')
  const [loading, setLoading]                 = useState(false)
  const [creatingContact, setCreatingContact] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!amount || parseFloat(amount) <= 0) { setError('Ingresa un monto válido'); return }
    if (parseFloat(amount) > 999_999_999)   { setError('El monto no puede superar $999.999.999'); return }

    let resolvedContactId = contactId
    if (creatingContact) {
      if (!newContactName.trim()) { setError('Ingresa el nombre del contacto'); return }
      const now  = Date.now()
      const c    = { id: nanoid(), userId: uid, name: newContactName.trim(), phone: null, email: null, note: null, createdAt: now, updatedAt: now, deletedAt: null }
      await addContact(c)
      resolvedContactId = c.id
    }
    if (!resolvedContactId) { setError('Selecciona un contacto'); return }

    setError('')
    setLoading(true)
    const now  = Date.now()
    const loan: Loan = {
      id: nanoid(), userId: uid, contactId: resolvedContactId, type,
      totalAmount: parseFloat(amount), currency, exchangeRate: 1,
      startDate: new Date(date).getTime(),
      dueDate: dueDate ? new Date(dueDate).getTime() : null,
      status: 'active', note: note.trim() || null,
      notifyEnabled: 0, notifyDaysBefore: null,
      closedAt: null, closedReason: null, receiptUri: null,
      createdAt: now, updatedAt: now,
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

  const fieldClass = "rounded-xl border-0 bg-[#0F172A] text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-1 focus-visible:ring-primary/60 h-10 px-3"

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-md">

      {/* Tipo toggle */}
      <div>
        <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-2 block">
          Tipo de préstamo
        </Label>
        <div className="flex rounded-xl p-1 gap-1" style={{ background: '#1E293B' }}>
          {(['lent', 'borrowed'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={cn(
                'flex-1 py-2.5 rounded-[10px] text-sm font-bold transition-all duration-200',
                type === t ? 'text-white' : 'text-muted-foreground hover:text-white/70',
              )}
              style={type === t ? {
                background: t === 'lent'
                  ? 'linear-gradient(135deg, #16a34a, #22C55E)'
                  : 'linear-gradient(135deg, #dc2626, #EF4444)',
              } : undefined}
            >
              {t === 'lent' ? '💸 Presté' : '🤝 Me prestaron'}
            </button>
          ))}
        </div>
      </div>

      {/* Contacto */}
      <div className="space-y-2">
        <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
          Contacto
        </Label>
        {!creatingContact ? (
          <div className="space-y-1.5">
            <Select value={contactId} onValueChange={(v) => { if (v) setContactId(v) }}>
              <SelectTrigger className={cn(fieldClass, 'w-full')}>
                <SelectValue placeholder="Seleccionar contacto" />
              </SelectTrigger>
              <SelectContent>
                {loanContacts.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <button
              type="button"
              className="text-xs font-semibold text-primary hover:underline"
              onClick={() => setCreatingContact(true)}
            >
              + Crear nuevo contacto
            </button>
          </div>
        ) : (
          <div className="space-y-1.5">
            <Input
              className={fieldClass}
              value={newContactName}
              onChange={(e) => setNewContactName(e.target.value)}
              maxLength={30}
              placeholder="Nombre del contacto"
            />
            <button
              type="button"
              className="text-xs font-semibold text-muted-foreground hover:text-foreground"
              onClick={() => setCreatingContact(false)}
            >
              ← Usar contacto existente
            </button>
          </div>
        )}
      </div>

      {/* Monto y moneda */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            Monto
          </Label>
          <AmountInput value={amount} onChange={setAmount} />
        </div>
        <div className="space-y-2">
          <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            Moneda
          </Label>
          <Select value={currency} onValueChange={(v) => { if (v) setCurrency(v) }}>
            <SelectTrigger className={cn(fieldClass, 'w-full')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCIES.map((c) => (
                <SelectItem key={c.code} value={c.code}>{c.code} — {c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Fechas */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            Fecha
          </Label>
          <Input className={fieldClass} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            Fecha límite
          </Label>
          <Input className={fieldClass} type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
      </div>

      {/* Nota */}
      <div className="space-y-2">
        <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
          Nota (opcional)
        </Label>
        <Input
          className={fieldClass}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={90}
          placeholder="¿Para qué fue?"
        />
      </div>

      {error && (
        <p className="text-sm text-destructive font-medium">{error}</p>
      )}

      {/* Botones */}
      <div className="flex gap-2.5 pt-1">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 rounded-xl py-3 text-sm font-bold text-white transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
          style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
        >
          {loading ? 'Guardando...' : 'Guardar préstamo'}
        </button>
        <button
          type="button"
          onClick={() => onSuccess ? onSuccess() : router.back()}
          className="rounded-xl px-5 py-3 text-sm font-bold text-muted-foreground transition-colors hover:text-foreground hover:bg-white/[0.06]"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
