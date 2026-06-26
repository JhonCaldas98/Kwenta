'use client'
import { useState } from 'react'
import { nanoid } from 'nanoid'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useTransactions } from '@/hooks/useTransactions'
import { useAccounts } from '@/hooks/useAccounts'
import { AmountInput } from '@/components/shared/AmountInput'
import { CategorySelect } from '@/components/shared/CategorySelect'
import { AccountSelect } from '@/components/shared/AccountSelect'
import { Input } from '@/components/ui/input'
import type { Transaction } from '@/types'

const FIELD_LABEL = 'block mb-1.5 text-[11px] font-bold uppercase tracking-widest text-muted-foreground'

const TYPE_OPTIONS = [
  { value: 'expense',  label: 'Gasto',          color: '#EF4444', bg: 'rgba(239,68,68,0.15)' },
  { value: 'income',   label: 'Ingreso',         color: '#22C55E', bg: 'rgba(34,197,94,0.15)' },
  { value: 'transfer', label: 'Transferencia',   color: '#F59E0B', bg: 'rgba(245,158,11,0.15)' },
]

interface Props {
  initialData?: Transaction
  onSuccess?: () => void
}

export function TransactionForm({ initialData, onSuccess }: Props) {
  const { addTransaction, updateTransaction } = useTransactions()
  const { accounts } = useAccounts()
  const router = useRouter()
  const isEdit = !!initialData?.id

  const [type,              setType]          = useState<'expense' | 'income' | 'transfer'>(initialData?.type ?? 'expense')
  const [amount,            setAmount]        = useState(initialData?.amount != null ? initialData.amount.toString() : '')
  const [accountId,         setAccountId]     = useState(initialData?.accountId ?? '')
  const [categoryId,        setCategoryId]    = useState(initialData?.categoryId ?? '')
  const [note,              setNote]          = useState(initialData?.note ?? '')
  const [date,              setDate]          = useState(
    initialData?.date
      ? new Date(initialData.date).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0]
  )
  const [transferAccountId, setTransferAcct]  = useState(initialData?.transferAccountId ?? '')
  const [error,             setError]         = useState('')
  const [loading,           setLoading]       = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!amount || parseFloat(amount) <= 0)      { setError('Ingresa un monto válido'); return }
    if (parseFloat(amount) > 999_999_999)         { setError('El monto no puede superar $999.999.999'); return }
    if (!accountId)                               { setError('Selecciona una cuenta'); return }
    if (type !== 'transfer' && !categoryId)       { setError('Selecciona una categoría'); return }
    if (type === 'transfer' && !transferAccountId) { setError('Selecciona la cuenta destino'); return }
    if (type === 'transfer' && transferAccountId === accountId) { setError('Las cuentas deben ser diferentes'); return }
    if (type === 'transfer') {
      const srcCurrency  = accounts.find((a) => a.id === accountId)?.currency
      const destCurrency = accounts.find((a) => a.id === transferAccountId)?.currency
      if (srcCurrency && destCurrency && srcCurrency !== destCurrency) {
        setError('Las transferencias entre cuentas de distinta moneda no están soportadas')
        return
      }
    }

    setError('')
    setLoading(true)
    const now = Date.now()
    const sourceAccount = accounts.find((a) => a.id === accountId)
    const tx: Transaction = {
      id:                initialData?.id ?? nanoid(),
      accountId,
      categoryId:        type !== 'transfer' ? (categoryId || null) : null,
      amount:            parseFloat(amount),
      currency:          sourceAccount?.currency ?? 'COP',
      exchangeRate:      1,
      type,
      transferAccountId: type === 'transfer' ? transferAccountId : null,
      note:              note.trim() || null,
      date:              new Date(date).getTime(),
      recurrentId:       null,
      loanPaymentId:     null,
      createdAt:         initialData?.createdAt ?? now,
      updatedAt:         now,
      deletedAt:         null,
    }

    try {
      if (isEdit) { await updateTransaction(tx); toast.success('Movimiento actualizado') }
      else        { await addTransaction(tx);    toast.success('Movimiento guardado')    }
      onSuccess ? onSuccess() : router.push('/transactions')
    } catch {
      setError('Error al guardar el movimiento')
    } finally {
      setLoading(false)
    }
  }

  const activeType = TYPE_OPTIONS.find((t) => t.value === type)!

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Tipo — segmented pill */}
      <div>
        <label className={FIELD_LABEL}>Tipo de movimiento</label>
        <div
          className="flex gap-1.5 p-1 rounded-xl"
          style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          {TYPE_OPTIONS.map(({ value, label, color, bg }) => {
            const active = type === value
            return (
              <button
                key={value}
                type="button"
                onClick={() => { setType(value as typeof type); setCategoryId('') }}
                className="flex-1 py-2 rounded-lg text-xs font-bold transition-all"
                style={{
                  background: active ? bg : 'transparent',
                  color: active ? color : '#64748B',
                  border: active ? `1px solid ${color}30` : '1px solid transparent',
                }}
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Monto */}
      <div>
        <label className={FIELD_LABEL}>Monto</label>
        <AmountInput value={amount} onChange={setAmount} placeholder="0" />
      </div>

      {/* Cuenta origen / Cuenta destino */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={FIELD_LABEL}>{type === 'transfer' ? 'Cuenta origen' : 'Cuenta'}</label>
          <AccountSelect value={accountId} onChange={setAccountId} />
        </div>
        {type === 'transfer' && (
          <div>
            <label className={FIELD_LABEL}>Cuenta destino</label>
            <AccountSelect value={transferAccountId} onChange={setTransferAcct} />
          </div>
        )}
        {type !== 'transfer' && (
          <div>
            <label className={FIELD_LABEL}>Categoría</label>
            <CategorySelect
              value={categoryId}
              onChange={setCategoryId}
              type={type}
              placeholder="Selecciona una categoría"
            />
          </div>
        )}
      </div>

      {/* Fecha + Nota */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={FIELD_LABEL}>Fecha</label>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-10 bg-black/20 border-white/10 focus:border-primary/50"
          />
        </div>
        <div>
          <label className={FIELD_LABEL}>Nota (opcional)</label>
          <Input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={90}
            placeholder="Descripción..."
            className="h-10 bg-black/20 border-white/10 focus:border-primary/50"
          />
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 h-11 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110 active:scale-95 disabled:opacity-50"
          style={{ background: `linear-gradient(135deg, ${activeType.color}, ${activeType.color}bb)` }}
        >
          {loading ? 'Guardando...' : isEdit ? 'Actualizar' : 'Guardar movimiento'}
        </button>
        <button
          type="button"
          onClick={() => onSuccess ? onSuccess() : router.back()}
          className="px-4 h-11 rounded-xl text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground hover:bg-white/[0.06]"
          style={{ border: '1px solid rgba(255,255,255,0.08)' }}
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
