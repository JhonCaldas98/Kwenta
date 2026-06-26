'use client'
import { use, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Plus, TrendingUp } from 'lucide-react'
import { useGoals } from '@/hooks/useGoals'
import { GoalCard } from '@/components/goals/GoalCard'
import { ContributionForm } from '@/components/goals/ContributionForm'
import { formatCurrency } from '@/lib/format'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'

export default function GoalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id }                   = use(params)
  const { goals, contributions } = useGoals()
  const [dialogOpen, setDialogOpen] = useState(false)

  const goal              = goals.find((g) => g.id === id)
  const goalContributions = contributions
    .filter((c) => c.goalId === id)
    .sort((a, b) => b.date - a.date)

  if (!goal) {
    return (
      <div className="w-full max-w-2xl mx-auto px-4 py-10 text-center text-muted-foreground">
        Meta no encontrada
      </div>
    )
  }

  const completed = goal.currentAmount >= goal.targetAmount

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-5 sm:px-6 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/goals"
          className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-white/[0.06]"
          style={{ border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <ArrowLeft className="h-4 w-4 text-muted-foreground" />
        </Link>
        <div className="flex-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Meta de ahorro</p>
          <h1 className="text-lg font-bold tracking-tight text-foreground mt-0.5">{goal.name}</h1>
        </div>
      </div>

      {/* Goal card (no linked) */}
      <GoalCard goal={goal} linked={false} />

      {/* Abonar CTA */}
      {!completed && (
        <button
          onClick={() => setDialogOpen(true)}
          className="w-full flex items-center justify-center gap-2 h-12 rounded-2xl text-sm font-bold text-white transition-all hover:brightness-110 active:scale-[0.99]"
          style={{ background: 'linear-gradient(135deg, #22C55E, #16a34a)' }}
        >
          <Plus className="h-4 w-4" /> Registrar aporte
        </button>
      )}

      {/* Historial de aportes */}
      {goalContributions.length > 0 && (
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-3">
            Historial de aportes
          </p>
          <div
            className="rounded-2xl overflow-hidden"
            style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            {goalContributions.map((c, i) => (
              <div
                key={c.id}
                className="flex items-center gap-3 px-4 sm:px-5 py-3.5"
                style={{ borderTop: i > 0 ? '1px solid rgba(255,255,255,0.04)' : undefined }}
              >
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                  style={{ background: 'rgba(34,197,94,0.15)' }}
                >
                  <TrendingUp className="h-4 w-4 text-green-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    +{formatCurrency(c.amount, 'COP')}
                  </p>
                  {c.note && (
                    <p className="text-xs text-muted-foreground truncate">{c.note}</p>
                  )}
                </div>
                <p className="text-xs text-muted-foreground shrink-0">
                  {format(new Date(c.date), "d MMM yyyy", { locale: es })}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {goalContributions.length === 0 && !completed && (
        <p className="text-sm text-muted-foreground text-center py-4">
          Aún no hay aportes. ¡Haz el primero!
        </p>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Agregar aporte</DialogTitle>
          </DialogHeader>
          <ContributionForm goalId={id} onSuccess={() => setDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  )
}
