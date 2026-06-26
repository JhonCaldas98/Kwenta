'use client'
import { useState } from 'react'
import { nanoid } from 'nanoid'
import { Plus, ListChecks, Check, Clock } from 'lucide-react'
import { useRecurring } from '@/hooks/useRecurring'
import { useCategories } from '@/hooks/useCategories'
import { useAccounts } from '@/hooks/useAccounts'
import { useKwentaData } from '@/providers/FirestoreProvider'
import { RecurringRow } from '@/components/recurring/RecurringRow'
import { Input } from '@/components/ui/input'
import { AmountInput } from '@/components/shared/AmountInput'
import { CategorySelect } from '@/components/shared/CategorySelect'
import { AccountSelect } from '@/components/shared/AccountSelect'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { FREQUENCIES } from '@/constants/frequencies'
import type { RecurringPayment } from '@/types'

const FIELD_LABEL = 'block mb-1.5 text-[11px] font-bold uppercase tracking-widest text-muted-foreground'

export default function RecurringPage() {
  const { recurring, loading, markAsPaid, undoPayment, addRecurring, removeRecurring } = useRecurring()
  const { categories } = useCategories()
  const { accounts }   = useAccounts()
  const { uid }        = useKwentaData()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [amount,     setAmount]     = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [accountId,  setAccountId]  = useState('')
  const [frequency,  setFrequency]  = useState('monthly')
  const [nextDue,    setNextDue]    = useState('')
  const [note,       setNote]       = useState('')
  const [formError,  setFormError]  = useState('')
  const [saving,     setSaving]     = useState(false)

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!amount || parseFloat(amount) <= 0) { setFormError('Ingresa un monto válido'); return }
    if (!accountId) { setFormError('Selecciona una cuenta'); return }
    setFormError('')
    setSaving(true)

    const payment: RecurringPayment = {
      id:             nanoid(),
      userId:         uid,
      amount:         parseFloat(amount),
      categoryId:     categoryId || null,
      accountId,
      frequency,
      nextDueDate:    nextDue ? new Date(nextDue).getTime() : null,
      alertDaysBefore: 1,
      note:           note.trim() || null,
      active:         1,
      paidAt:         null,
      paidTxId:       null,
      paidAmount:     0,
    }

    try {
      await addRecurring(payment)
      setAmount(''); setCategoryId(''); setAccountId('')
      setFrequency('monthly'); setNextDue(''); setNote('')
      setDialogOpen(false)
    } catch {
      setFormError('Error al guardar. Intenta de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  const pending      = recurring.filter((r) => !r.paidAt && r.active === 1).sort((a, b) => (a.nextDueDate ?? 0) - (b.nextDueDate ?? 0))
  const paidThisCycle = recurring.filter((r) => !!r.paidAt).sort((a, b) => (b.paidAt ?? 0) - (a.paidAt ?? 0))

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-5 sm:px-6 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Compromisos</p>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mt-0.5">Pagos recurrentes</h1>
        </div>
        <button
          onClick={() => setDialogOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110 active:scale-95"
          style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
        >
          <Plus className="h-4 w-4" /> Nuevo
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : recurring.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-16 rounded-2xl gap-3"
          style={{ background: '#1E293B', border: '1px dashed rgba(255,255,255,0.08)' }}
        >
          <ListChecks className="h-10 w-10 text-white/10" />
          <p className="text-sm text-muted-foreground text-center">
            Sin pagos recurrentes.<br />Agrega uno con el botón «+ Nuevo».
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {pending.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-3.5 w-3.5 text-amber-400" />
                <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Pendientes</p>
              </div>
              <div
                className="rounded-2xl overflow-hidden"
                style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                {pending.map((p, i) => (
                  <div key={p.id} style={{ borderTop: i > 0 ? '1px solid rgba(255,255,255,0.04)' : undefined }}>
                    <RecurringRow
                      payment={p}
                      category={categories.find((c) => c.id === p.categoryId)}
                      account={accounts.find((a) => a.id === p.accountId)}
                      onPay={markAsPaid}
                      onUndo={undoPayment}
                      onDelete={removeRecurring}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {paidThisCycle.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Check className="h-3.5 w-3.5 text-green-400" />
                <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Pagados este ciclo</p>
              </div>
              <div
                className="rounded-2xl overflow-hidden"
                style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                {paidThisCycle.map((p, i) => (
                  <div key={p.id} style={{ borderTop: i > 0 ? '1px solid rgba(255,255,255,0.04)' : undefined }}>
                    <RecurringRow
                      payment={p}
                      category={categories.find((c) => c.id === p.categoryId)}
                      account={accounts.find((a) => a.id === p.accountId)}
                      onPay={markAsPaid}
                      onUndo={undoPayment}
                      onDelete={removeRecurring}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dialog nuevo pago */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nuevo pago recurrente</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4 pt-1">
            <div>
              <label className={FIELD_LABEL}>Monto</label>
              <AmountInput value={amount} onChange={setAmount} placeholder="0" />
            </div>
            <div>
              <label className={FIELD_LABEL}>Cuenta</label>
              <AccountSelect value={accountId} onChange={setAccountId} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={FIELD_LABEL}>Frecuencia</label>
                <Select value={frequency} onValueChange={(v) => { if (v) setFrequency(v) }}>
                  <SelectTrigger className="h-10 bg-black/20 border-white/10"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {FREQUENCIES.map((f) => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className={FIELD_LABEL}>Próximo vencimiento</label>
                <Input
                  type="date"
                  value={nextDue}
                  onChange={(e) => setNextDue(e.target.value)}
                  className="h-10 bg-black/20 border-white/10"
                />
              </div>
            </div>
            <div>
              <label className={FIELD_LABEL}>Categoría (opcional)</label>
              <CategorySelect value={categoryId} onChange={setCategoryId} placeholder="Sin categoría" />
            </div>
            <div>
              <label className={FIELD_LABEL}>Nota (opcional)</label>
              <Input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ej. Netflix, Arriendo..."
                className="h-10 bg-black/20 border-white/10"
              />
            </div>
            {formError && <p className="text-sm text-destructive">{formError}</p>}
            <button
              type="submit"
              disabled={saving}
              className="w-full h-10 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110 active:scale-95 disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
