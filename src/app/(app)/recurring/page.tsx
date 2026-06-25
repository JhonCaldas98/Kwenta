'use client'
import { useState } from 'react'
import { nanoid } from 'nanoid'
import { useRecurring } from '@/hooks/useRecurring'
import { useCategories } from '@/hooks/useCategories'
import { useAccounts } from '@/hooks/useAccounts'
import { useKwentaData } from '@/providers/FirestoreProvider'
import { RecurringRow } from '@/components/recurring/RecurringRow'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AmountInput } from '@/components/shared/AmountInput'
import { CategorySelect } from '@/components/shared/CategorySelect'
import { AccountSelect } from '@/components/shared/AccountSelect'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FREQUENCIES } from '@/constants/frequencies'
import type { RecurringPayment } from '@/types'

export default function RecurringPage() {
  const { recurring, loading, markAsPaid, undoPayment, addRecurring, removeRecurring } =
    useRecurring()
  const { categories } = useCategories()
  const { accounts } = useAccounts()
  const { uid } = useKwentaData()

  const [showForm, setShowForm] = useState(false)
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [accountId, setAccountId] = useState('')
  const [frequency, setFrequency] = useState('monthly')
  const [nextDueDate, setNextDue] = useState('')
  const [note, setNote] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!amount || parseFloat(amount) <= 0) {
      setFormError('Ingresa un monto válido')
      return
    }
    if (!accountId) {
      setFormError('Selecciona una cuenta')
      return
    }
    setFormError('')
    setSaving(true)

    const payment: RecurringPayment = {
      id: nanoid(),
      userId: uid,
      amount: parseFloat(amount),
      categoryId: categoryId || null,
      accountId,
      frequency,
      nextDueDate: nextDueDate ? new Date(nextDueDate).getTime() : null,
      alertDaysBefore: 1,
      note: note.trim() || null,
      active: 1,
      paidAt: null,
      paidTxId: null,
      paidAmount: 0,
    }

    try {
      await addRecurring(payment)
      setAmount('')
      setCategoryId('')
      setAccountId('')
      setFrequency('monthly')
      setNextDue('')
      setNote('')
      setShowForm(false)
    } catch {
      setFormError('Error al guardar. Intenta de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  // Split into pending (not paid) and paid this cycle
  const pending = recurring
    .filter((r) => !r.paidAt && r.active === 1)
    .sort((a, b) => (a.nextDueDate ?? 0) - (b.nextDueDate ?? 0))

  const paidThisCycle = recurring
    .filter((r) => !!r.paidAt)
    .sort((a, b) => (b.paidAt ?? 0) - (a.paidAt ?? 0))

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Pendientes de pago</h1>
        <Button size="sm" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Cancelar' : '+ Nuevo'}
        </Button>
      </div>

      {/* New recurring form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Nuevo pago recurrente</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-1">
                <Label>Monto</Label>
                <AmountInput value={amount} onChange={setAmount} placeholder="0" />
              </div>

              <div className="space-y-1">
                <Label>Cuenta</Label>
                <AccountSelect value={accountId} onChange={setAccountId} />
              </div>

              <div className="space-y-1">
                <Label>Categoría (opcional)</Label>
                <CategorySelect
                  value={categoryId}
                  onChange={setCategoryId}
                  placeholder="Sin categoría"
                />
              </div>

              <div className="space-y-1">
                <Label>Frecuencia</Label>
                <Select value={frequency} onValueChange={(v) => { if (v != null) setFrequency(v as string) }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FREQUENCIES.map((f) => (
                      <SelectItem key={f.value} value={f.value}>
                        {f.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label>Próximo vencimiento</Label>
                <Input
                  type="date"
                  value={nextDueDate}
                  onChange={(e) => setNextDue(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <Label>Nota (opcional)</Label>
                <Input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ej. Netflix, Arriendo..."
                />
              </div>

              {formError && <p className="text-sm text-destructive">{formError}</p>}

              <Button type="submit" disabled={saving} className="w-full">
                {saving ? 'Guardando...' : 'Guardar'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* List */}
      {loading ? (
        <p className="text-muted-foreground text-sm">Cargando...</p>
      ) : recurring.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Sin pagos recurrentes configurados. ¡Agrega uno con &quot;+ Nuevo&quot;!
        </p>
      ) : (
        <div className="space-y-6">
          {/* Pendientes */}
          {pending.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Pendientes
              </h2>
              <div className="divide-y divide-border rounded-lg border border-border overflow-hidden">
                {pending.map((p) => (
                  <RecurringRow
                    key={p.id}
                    payment={p}
                    category={categories.find((c) => c.id === p.categoryId) ?? undefined}
                    account={accounts.find((a) => a.id === p.accountId) ?? undefined}
                    onPay={markAsPaid}
                    onUndo={undoPayment}
                    onDelete={removeRecurring}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Pagados este ciclo */}
          {paidThisCycle.length > 0 && (
            <div>
              {pending.length > 0 && <Separator className="mb-6" />}
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Pagados este ciclo
              </h2>
              <div className="divide-y divide-border rounded-lg border border-border overflow-hidden">
                {paidThisCycle.map((p) => (
                  <RecurringRow
                    key={p.id}
                    payment={p}
                    category={categories.find((c) => c.id === p.categoryId) ?? undefined}
                    account={accounts.find((a) => a.id === p.accountId) ?? undefined}
                    onPay={markAsPaid}
                    onUndo={undoPayment}
                    onDelete={removeRecurring}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
