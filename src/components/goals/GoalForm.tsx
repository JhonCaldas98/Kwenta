'use client'
import { useState } from 'react'
import { nanoid } from 'nanoid'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useGoals } from '@/hooks/useGoals'
import { useKwentaData } from '@/providers/FirestoreProvider'
import { AmountInput } from '@/components/shared/AmountInput'
import { AccountSelect } from '@/components/shared/AccountSelect'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { SavingGoal } from '@/types'

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#8B5CF6']

interface Props {
  onSuccess?: () => void
}

export function GoalForm({ onSuccess }: Props) {
  const { addGoal }        = useGoals()
  const { uid }            = useKwentaData()
  const router             = useRouter()

  const [name, setName]             = useState('')
  const [targetAmount, setTarget]   = useState('')
  const [deadline, setDeadline]     = useState('')
  const [accountId, setAccountId]   = useState('')
  const [color, setColor]           = useState(COLORS[0])
  const [error, setError]           = useState('')
  const [loading, setLoading]       = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      setError('El nombre es obligatorio')
      return
    }
    if (!targetAmount || parseFloat(targetAmount) <= 0) {
      setError('Ingresa un monto objetivo válido')
      return
    }
    setError('')
    setLoading(true)

    const goal: SavingGoal = {
      id:            nanoid(),
      userId:        uid,
      name:          name.trim(),
      targetAmount:  parseFloat(targetAmount),
      currentAmount: 0,
      deadline:      deadline ? new Date(deadline).getTime() : null,
      accountId:     accountId || null,
      createdAt:     Date.now(),
    }

    try {
      await addGoal(goal)
      toast.success('Meta creada')
      onSuccess ? onSuccess() : router.push('/goals')
    } catch {
      setError('Error al guardar la meta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      <div className="space-y-2">
        <Label>Nombre de la meta</Label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej: Fondo de emergencia"
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Monto objetivo</Label>
        <AmountInput value={targetAmount} onChange={setTarget} />
      </div>

      <div className="space-y-2">
        <Label>Fecha límite (opcional)</Label>
        <Input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label>Cuenta asociada (opcional)</Label>
        <AccountSelect
          value={accountId}
          onChange={setAccountId}
          placeholder="Sin cuenta específica"
        />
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
              style={{
                backgroundColor: c,
                borderColor: color === c ? 'white' : 'transparent',
              }}
            />
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? 'Guardando...' : 'Crear meta'}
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
