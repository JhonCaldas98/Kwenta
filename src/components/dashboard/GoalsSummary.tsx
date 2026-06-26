'use client'
import Link from 'next/link'
import { ArrowRight, Target } from 'lucide-react'
import { useGoals } from '@/hooks/useGoals'
import { formatCurrency } from '@/lib/format'

export function GoalsSummary() {
  const { goals } = useGoals()

  const active = goals
    .filter((g) => g.currentAmount < g.targetAmount)
    .sort((a, b) => (b.currentAmount / b.targetAmount) - (a.currentAmount / a.targetAmount))
    .slice(0, 3)

  if (active.length === 0) return null

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.05)' }}
    >
      <div className="flex items-center justify-between px-4 sm:px-5 pt-4 sm:pt-5 pb-3 sm:pb-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            Progreso
          </p>
          <p className="text-base font-bold text-foreground mt-0.5">Metas activas</p>
        </div>
        <Link
          href="/goals"
          className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          Ver todas <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="px-4 sm:px-5 pb-4 sm:pb-5 space-y-4">
        {active.map((goal) => {
          const pct       = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)
          const remaining = goal.targetAmount - goal.currentAmount

          return (
            <Link key={goal.id} href={`/goals/${goal.id}`}>
              <div className="group space-y-2 rounded-xl p-3 transition-colors hover:bg-white/[0.04]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                      style={{ background: 'rgba(99,102,241,0.15)' }}
                    >
                      <Target className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <p className="truncate text-sm font-semibold text-foreground">{goal.name}</p>
                  </div>
                  <p className="shrink-0 text-[11px] font-bold" style={{ color: '#818CF8' }}>
                    {Math.round(pct)}%
                  </p>
                </div>

                {/* Barra */}
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(0,0,0,0.3)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${pct}%`,
                      background: pct >= 75
                        ? 'linear-gradient(90deg, #22C55E, #16a34a)'
                        : 'linear-gradient(90deg, #6366F1, #818CF8)',
                    }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>{formatCurrency(goal.currentAmount, 'COP')} ahorrado</span>
                  <span>faltan {formatCurrency(remaining, 'COP')}</span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
