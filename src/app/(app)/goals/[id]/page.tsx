'use client'
import { use, useState } from 'react'
import { useGoals } from '@/hooks/useGoals'
import { GoalCard } from '@/components/goals/GoalCard'
import { ContributionForm } from '@/components/goals/ContributionForm'
import { formatCurrency } from '@/lib/format'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'

export default function GoalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id }          = use(params)
  const { goals, contributions } = useGoals()
  const [dialogOpen, setDialogOpen] = useState(false)

  const goal              = goals.find((g) => g.id === id)
  const goalContributions = contributions
    .filter((c) => c.goalId === id)
    .sort((a, b) => b.date - a.date)

  if (!goal) {
    return <div className="p-6 text-muted-foreground">Meta no encontrada</div>
  }

  const completed = goal.currentAmount >= goal.targetAmount

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{goal.name}</h1>
      </div>

      <GoalCard goal={goal} linked={false} />

      {!completed && (
        <>
          <Button onClick={() => setDialogOpen(true)}>+ Abonar</Button>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Agregar aporte</DialogTitle>
              </DialogHeader>
              <ContributionForm
                goalId={id}
                onSuccess={() => setDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </>
      )}

      {goalContributions.length > 0 && (
        <>
          <Separator />
          <h2 className="text-lg font-semibold">Historial de aportes</h2>
          <div className="space-y-2">
            {goalContributions.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between text-sm py-2 border-b border-border"
              >
                <div>
                  <p>{format(new Date(c.date), 'd MMM yyyy', { locale: es })}</p>
                  {c.note && (
                    <p className="text-xs text-muted-foreground">{c.note}</p>
                  )}
                </div>
                <p className="font-semibold text-green-400">
                  +{formatCurrency(c.amount, 'COP')}
                </p>
              </div>
            ))}
          </div>
        </>
      )}

      {goalContributions.length === 0 && !completed && (
        <p className="text-sm text-muted-foreground">
          Aún no hay aportes. ¡Haz el primero!
        </p>
      )}
    </div>
  )
}
