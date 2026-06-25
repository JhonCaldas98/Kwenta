'use client'
import { useState } from 'react'
import { nanoid } from 'nanoid'
import { toast } from 'sonner'
import { useGoals } from '@/hooks/useGoals'
import { AmountInput } from '@/components/shared/AmountInput'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { GoalContribution } from '@/types'

interface Props {
  goalId:    string
  onSuccess: () => void
}

export function ContributionForm({ goalId, onSuccess }: Props) {
  const { addContribution } = useGoals()

  const [amount, setAmount]     = useState('')
  const [note, setNote]         = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!amount || parseFloat(amount) <= 0) {
      setError('Ingresa un monto válido')
      return
    }
    setError('')
    setLoading(true)

    const now = Date.now()
    const contribution: GoalContribution = {
      id:        nanoid(),
      goalId,
      amount:    parseFloat(amount),
      note:      note.trim() || null,
      date:      now,
      createdAt: now,
    }

    try {
      await addContribution(contribution)
      toast.success('Aporte registrado')
      onSuccess()
    } catch {
      setError('Error al registrar el aporte')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1">
        <Label>Monto del aporte</Label>
        <AmountInput value={amount} onChange={setAmount} />
      </div>

      <div className="space-y-1">
        <Label>Nota (opcional)</Label>
        <Input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Ej: Ahorro mensual"
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2 pt-1">
        <Button type="submit" disabled={loading} size="sm">
          {loading ? 'Guardando...' : 'Agregar aporte'}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onSuccess}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
