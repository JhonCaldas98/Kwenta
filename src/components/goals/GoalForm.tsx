'use client'
import { useState } from 'react'
import { nanoid } from 'nanoid'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useGoals } from '@/hooks/useGoals'
import { useKwentaData } from '@/providers/FirestoreProvider'
import { AmountInput } from '@/components/shared/AmountInput'
import { AccountSelect } from '@/components/shared/AccountSelect'
import { Input } from '@/components/ui/input'
import type { SavingGoal } from '@/types'

const FIELD_LABEL = 'block mb-1.5 text-[11px] font-bold uppercase tracking-widest text-muted-foreground'

interface Props {
  onSuccess?: () => void
}

export function GoalForm({ onSuccess }: Props) {
  const { addGoal }  = useGoals()
  const { uid }      = useKwentaData()
  const router       = useRouter()

  const [name,         setName]     = useState('')
  const [targetAmount, setTarget]   = useState('')
  const [deadline,     setDeadline] = useState('')
  const [accountId,    setAccount]  = useState('')
  const [error,        setError]    = useState('')
  const [loading,      setLoading]  = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) { setError('El nombre es obligatorio'); return }
    if (!targetAmount || parseFloat(targetAmount) <= 0) { setError('Ingresa un monto objetivo válido'); return }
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
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className={FIELD_LABEL}>Nombre de la meta</label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej: Fondo de emergencia"
          required
          className="h-10 bg-black/20 border-white/10 focus:border-primary/50"
        />
      </div>

      <div>
        <label className={FIELD_LABEL}>Monto objetivo</label>
        <AmountInput value={targetAmount} onChange={setTarget} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={FIELD_LABEL}>Fecha límite (opcional)</label>
          <Input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="h-10 bg-black/20 border-white/10 focus:border-primary/50"
          />
        </div>
        <div>
          <label className={FIELD_LABEL}>Cuenta asociada (opcional)</label>
          <AccountSelect value={accountId} onChange={setAccount} placeholder="Sin cuenta específica" />
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 h-10 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110 active:scale-95 disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
        >
          {loading ? 'Guardando...' : 'Crear meta'}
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
