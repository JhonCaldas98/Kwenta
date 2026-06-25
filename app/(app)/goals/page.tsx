'use client'
import Link from 'next/link'
import { useGoals } from '@/hooks/useGoals'
import { GoalCard } from '@/components/goals/GoalCard'
import { Button } from '@/components/ui/button'

export default function GoalsPage() {
  const { goals, loading } = useGoals()

  const active    = goals.filter((g) => g.currentAmount < g.targetAmount)
  const completed = goals.filter((g) => g.currentAmount >= g.targetAmount)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Metas de ahorro</h1>
        <Link href="/goals/new">
          <Button size="sm">+ Nueva meta</Button>
        </Link>
      </div>

      {loading ? (
        <p className="text-muted-foreground text-sm">Cargando...</p>
      ) : goals.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Sin metas. ¡Crea una para empezar a ahorrar!
        </p>
      ) : (
        <div className="space-y-6">
          {active.length > 0 && (
            <div className="space-y-3">
              {active.map((g) => (
                <GoalCard key={g.id} goal={g} />
              ))}
            </div>
          )}

          {completed.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Metas alcanzadas
              </h2>
              {completed.map((g) => (
                <GoalCard key={g.id} goal={g} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
