'use client'
import { useState } from 'react'
import { nanoid } from 'nanoid'
import { useRouter } from 'next/navigation'
import { useAccounts } from '@/hooks/useAccounts'
import { useKwentaData } from '@/providers/FirestoreProvider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AmountInput } from '@/components/shared/AmountInput'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { CURRENCIES } from '@/constants/currencies'
import type { Account } from '@/types'

const ACCOUNT_TYPES = ['efectivo', 'corriente', 'ahorros', 'crédito', 'inversión', 'otro']
const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6']

interface Props {
  initialValues?: Account
  onSuccess?: () => void
}

export function AccountForm({ initialValues, onSuccess }: Props) {
  const { addAccount, updateAccount } = useAccounts()
  const { uid } = useKwentaData()
  const router = useRouter()
  const isEdit = !!initialValues?.id

  const [name, setName]         = useState(initialValues?.name ?? '')
  const [type, setType]         = useState(initialValues?.type ?? 'efectivo')
  const [balance, setBalance]   = useState(initialValues?.balance?.toString() ?? '0')
  const [currency, setCurrency] = useState(initialValues?.currency ?? 'COP')
  const [color, setColor]       = useState(initialValues?.color ?? '#6366F1')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) { setError('El nombre es obligatorio'); return }
    setError('')
    setLoading(true)
    const now = Date.now()
    const account: Account = {
      id: initialValues?.id ?? nanoid(),
      userId: uid,
      name: name.trim(),
      type,
      balance: parseFloat(balance) || 0,
      currency,
      exchangeRate: 1,
      color,
      icon: 'wallet',
      createdAt: initialValues?.createdAt ?? now,
      updatedAt: now,
      deletedAt: null,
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
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      <div className="space-y-2">
        <Label>Nombre</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Mi cuenta" required />
      </div>
      <div className="space-y-2">
        <Label>Tipo</Label>
        <Select value={type} onValueChange={(v) => { if (v != null) setType(v as string) }}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {ACCOUNT_TYPES.map((t) => (
              <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {!isEdit && (
        <div className="space-y-2">
          <Label>Saldo inicial</Label>
          <AmountInput value={balance} onChange={setBalance} />
        </div>
      )}
      <div className="space-y-2">
        <Label>Moneda</Label>
        <Select value={currency} onValueChange={(v) => { if (v != null) setCurrency(v as string) }}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {CURRENCIES.map((c) => (
              <SelectItem key={c.code} value={c.code}>{c.code} — {c.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Color</Label>
        <div className="flex gap-2 flex-wrap">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className="w-8 h-8 rounded-full border-2 transition-all"
              style={{ backgroundColor: c, borderColor: color === c ? 'white' : 'transparent' }}
            />
          ))}
        </div>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? 'Guardando...' : isEdit ? 'Actualizar' : 'Crear cuenta'}
        </Button>
        <Button type="button" variant="outline" onClick={() => onSuccess ? onSuccess() : router.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
