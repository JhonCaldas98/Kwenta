'use client'
import { useState } from 'react'
import { nanoid } from 'nanoid'
import { toast } from 'sonner'
import { useGoals } from '@/hooks/useGoals'
import { AmountInput } from '@/components/shared/AmountInput'
import { Input } from '@/components/ui/input'
import type { GoalContribution } from '@/types'

const FIELD_LABEL = 'block mb-1.5 text-[11px] font-bold uppercase tracking-widest text-muted-foreground'

interface Props {
  goalId:    string
  onSuccess: () => void
}

export function ContributionForm({ goalId, onSuccess }: Props) {
  const { addContribution } = useGoals()

  const [amount,  setAmount]  = useState('')
  const [note,    setNote]    = useState('')
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!amount || parseFloat(amount) <= 0) { setError('Ingresa un monto válido'); return }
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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={FIELD_LABEL}>Monto del aporte</label>
        <AmountInput value={amount} onChange={setAmount} />
      </div>

      <div>
        <label className={FIELD_LABEL}>Nota (opcional)</label>
        <Input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Ej: Ahorro mensual"
          className="h-10 bg-black/20 border-white/10 focus:border-primary/50"
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 h-10 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110 active:scale-95 disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #22C55E, #16a34a)' }}
        >
          {loading ? 'Guardando...' : 'Agregar aporte'}
        </button>
        <button
          type="button"
          onClick={onSuccess}
          className="px-4 h-10 rounded-xl text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground hover:bg-white/[0.06]"
          style={{ border: '1px solid rgba(255,255,255,0.08)' }}
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
