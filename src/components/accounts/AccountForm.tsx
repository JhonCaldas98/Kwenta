'use client'
import { useState } from 'react'
import { nanoid } from 'nanoid'
import { useRouter } from 'next/navigation'
import { useAccounts } from '@/hooks/useAccounts'
import { useKwentaData } from '@/providers/FirestoreProvider'
import { Input } from '@/components/ui/input'
import { AmountInput } from '@/components/shared/AmountInput'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { CURRENCIES } from '@/constants/currencies'
import type { Account } from '@/types'

const ACCOUNT_TYPES = ['efectivo', 'corriente', 'ahorros', 'crédito', 'inversión', 'otro']
const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  efectivo: 'Efectivo', corriente: 'Corriente', ahorros: 'Ahorros',
  crédito: 'Crédito', inversión: 'Inversión', otro: 'Otro',
}
const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6']

const FIELD_LABEL = 'block mb-1.5 text-[11px] font-bold uppercase tracking-widest text-muted-foreground'

interface Props {
  initialValues?: Account
  onSuccess?: () => void
}

export function AccountForm({ initialValues, onSuccess }: Props) {
  const { addAccount, updateAccount } = useAccounts()
  const { uid } = useKwentaData()
  const router  = useRouter()
  const isEdit  = !!initialValues?.id

  const [name,     setName]     = useState(initialValues?.name ?? '')
  const [type,     setType]     = useState(initialValues?.type ?? 'efectivo')
  const [balance,  setBalance]  = useState(initialValues?.balance?.toString() ?? '0')
  const [currency, setCurrency] = useState(initialValues?.currency ?? 'COP')
  const [color,    setColor]    = useState(initialValues?.color ?? '#6366F1')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) { setError('El nombre es obligatorio'); return }
    setError('')
    setLoading(true)
    const now = Date.now()
    const account: Account = {
      id:           initialValues?.id ?? nanoid(),
      userId:       uid,
      name:         name.trim(),
      type,
      balance:      parseFloat(balance) || 0,
      currency,
      exchangeRate: 1,
      color,
      icon:         'wallet',
      createdAt:    initialValues?.createdAt ?? now,
      updatedAt:    now,
      deletedAt:    null,
    }
    try {
      if (isEdit) await updateAccount(account)
      else        await addAccount(account)
      onSuccess ? onSuccess() : router.push('/accounts')
    } catch {
      setError('Error al guardar la cuenta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Nombre */}
      <div>
        <label className={FIELD_LABEL}>Nombre</label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Mi cuenta"
          required
          className="h-10 bg-black/20 border-white/10 focus:border-primary/50"
        />
      </div>

      {/* Tipo + Moneda */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={FIELD_LABEL}>Tipo</label>
          <Select value={type} onValueChange={(v) => { if (v) setType(v) }}>
            <SelectTrigger className="h-10 bg-black/20 border-white/10"><SelectValue /></SelectTrigger>
            <SelectContent>
              {ACCOUNT_TYPES.map((t) => (
                <SelectItem key={t} value={t}>{ACCOUNT_TYPE_LABELS[t]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className={FIELD_LABEL}>Moneda</label>
          <Select value={currency} onValueChange={(v) => { if (v) setCurrency(v) }}>
            <SelectTrigger className="h-10 bg-black/20 border-white/10"><SelectValue /></SelectTrigger>
            <SelectContent>
              {CURRENCIES.map((c) => (
                <SelectItem key={c.code} value={c.code}>{c.code} — {c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Saldo inicial (solo crear) */}
      {!isEdit && (
        <div>
          <label className={FIELD_LABEL}>Saldo inicial</label>
          <AmountInput value={balance} onChange={setBalance} />
        </div>
      )}

      {/* Color */}
      <div>
        <label className={FIELD_LABEL}>Color</label>
        <div className="flex gap-2 flex-wrap mt-1">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className="w-8 h-8 rounded-full border-2 transition-all hover:scale-110"
              style={{ backgroundColor: c, borderColor: color === c ? 'white' : 'transparent' }}
            />
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {/* Botones */}
      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 h-10 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110 active:scale-95 disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
        >
          {loading ? 'Guardando...' : isEdit ? 'Actualizar' : 'Crear cuenta'}
        </button>
        <button
          type="button"
          onClick={() => onSuccess ? onSuccess() : router.back()}
          className="px-4 h-10 rounded-xl text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground hover:bg-white/[0.06]"
          style={{ border: '1px solid rgba(255,255,255,0.08)' }}
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
