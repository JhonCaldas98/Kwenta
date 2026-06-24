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
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Transaction } from '@/types'

interface Props {
  initialData?: Transaction
  onSuccess?: () => void
}

export function TransactionForm({ initialData, onSuccess }: Props) {
  const { addTransaction, updateTransaction } = useTransactions()
  const { accounts } = useAccounts()
  const router = useRouter()

  const isEdit = !!initialData?.id

  const [type, setType] = useState<'expense' | 'income' | 'transfer'>(
    initialData?.type ?? 'expense'
  )
  const [amount, setAmount] = useState(
    initialData?.amount != null ? initialData.amount.toString() : ''
  )
  const [accountId, setAccountId] = useState(initialData?.accountId ?? '')
  const [categoryId, setCategoryId] = useState(initialData?.categoryId ?? '')
  const [note, setNote] = useState(initialData?.note ?? '')
  const [date, setDate] = useState(
    initialData?.date
      ? new Date(initialData.date).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0]
  )
  const [transferAccountId, setTransferAccountId] = useState(
    initialData?.transferAccountId ?? ''
  )
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!amount || parseFloat(amount) <= 0) {
      setError('Ingresa un monto válido')
      return
    }
    if (!accountId) {
      setError('Selecciona una cuenta')
      return
    }
    if (type !== 'transfer' && !categoryId) {
      setError('Selecciona una categoría')
      return
    }
    if (type === 'transfer' && !transferAccountId) {
      setError('Selecciona la cuenta destino')
      return
    }
    if (type === 'transfer' && transferAccountId === accountId) {
      setError('Las cuentas deben ser diferentes')
      return
    }

    setError('')
    setLoading(true)

    const now = Date.now()
    const sourceAccount = accounts.find((a) => a.id === accountId)
    const tx: Transaction = {
      id: initialData?.id ?? nanoid(),
      accountId,
      categoryId: type !== 'transfer' ? (categoryId || null) : null,
      amount: parseFloat(amount),
      currency: sourceAccount?.currency ?? 'COP',
      exchangeRate: 1,
      type,
      transferAccountId: type === 'transfer' ? transferAccountId : null,
      note: note.trim() || null,
      date: new Date(date).getTime(),
      recurrentId: null,
      loanPaymentId: null,
      createdAt: initialData?.createdAt ?? now,
      updatedAt: now,
      deletedAt: null,
    }

    try {
      if (isEdit) {
        await updateTransaction(tx)
        toast.success('Movimiento actualizado')
      } else {
        await addTransaction(tx)
        toast.success('Movimiento guardado')
      }
      if (onSuccess) {
        onSuccess()
      } else {
        router.push('/transactions')
      }
    } catch {
      setError('Error al guardar el movimiento')
      toast.error('Error al guardar el movimiento')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      {/* Tipo */}
      <div className="space-y-2">
        <Label>Tipo</Label>
        <Select
          value={type}
          onValueChange={(v) => {
            if (v != null) {
              setType(v as typeof type)
              setCategoryId('')
            }
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="expense">Gasto</SelectItem>
            <SelectItem value="income">Ingreso</SelectItem>
            <SelectItem value="transfer">Transferencia</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Monto */}
      <div className="space-y-2">
        <Label>Monto</Label>
        <AmountInput value={amount} onChange={setAmount} placeholder="0" />
      </div>

      {/* Cuenta (origen) */}
      <div className="space-y-2">
        <Label>{type === 'transfer' ? 'Cuenta origen' : 'Cuenta'}</Label>
        <AccountSelect value={accountId} onChange={setAccountId} />
      </div>

      {/* Cuenta destino (solo transferencias) */}
      {type === 'transfer' && (
        <div className="space-y-2">
          <Label>Cuenta destino</Label>
          <AccountSelect value={transferAccountId} onChange={setTransferAccountId} />
        </div>
      )}

      {/* Categoría (no en transferencias) */}
      {type !== 'transfer' && (
        <div className="space-y-2">
          <Label>Categoría</Label>
          <CategorySelect
            value={categoryId}
            onChange={setCategoryId}
            type={type}
            placeholder="Selecciona una categoría"
          />
        </div>
      )}

      {/* Fecha */}
      <div className="space-y-2">
        <Label>Fecha</Label>
        <Input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      {/* Nota */}
      <div className="space-y-2">
        <Label>Nota (opcional)</Label>
        <Input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Descripción..."
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? 'Guardando...' : isEdit ? 'Actualizar' : 'Guardar'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => (onSuccess ? onSuccess() : router.back())}
        >
          Cancelar
        </Button>
      </div>
    </form>
  )
}
