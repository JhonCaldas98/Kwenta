'use client'
import Link from 'next/link'
import { formatCurrency } from '@/lib/format'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { CheckCircle2, Calendar } from 'lucide-react'
import type { SavingGoal } from '@/types'

interface Props {
  goal: SavingGoal
  linked?: boolean
}

export function GoalCard({ goal, linked = true }: Props) {
  const pct       = goal.targetAmount > 0 ? Math.min((goal.currentAmount / goal.targetAmount) * 100, 100) : 0
  const completed = goal.currentAmount >= goal.targetAmount
  const remaining = goal.targetAmount - goal.currentAmount

  const card = (
    <div
      className="rounded-2xl overflow-hidden transition-all hover:brightness-110 active:scale-[0.99]"
      style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}
    >
      <div
        className="h-1"
        style={{
          background: completed
            ? 'linear-gradient(90deg, #22C55E, #16a34a)'
            : 'linear-gradient(90deg, #6366F1, #818CF8)',
        }}
      />

      <div className="px-4 sm:px-5 py-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <p className="font-bold text-foreground leading-tight">{goal.name}</p>
          {completed ? (
            <div
              className="flex items-center gap-1 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold text-green-300"
              style={{ background: 'rgba(34,197,94,0.15)' }}
            >
              <CheckCircle2 className="h-3 w-3" /> Alcanzada
            </div>
          ) : (
            <span className="shrink-0 text-[13px] font-extrabold" style={{ color: '#818CF8' }}>
              {Math.round(pct)}%
            </span>
          )}
        </div>

        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(0,0,0,0.3)' }}>
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${pct}%`,
              background: completed
                ? 'linear-gradient(90deg, #22C55E, #16a34a)'
                : 'linear-gradient(90deg, #6366F1, #818CF8)',
            }}
          />
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="font-extrabold" style={{ color: '#22C55E' }}>
            {formatCurrency(goal.currentAmount, 'COP')}
          </span>
          <span className="text-muted-foreground text-xs">
            de {formatCurrency(goal.targetAmount, 'COP')}
          </span>
        </div>

        {(goal.deadline || (!completed && remaining > 0)) && (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            {goal.deadline && (
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {format(new Date(goal.deadline), "d 'de' MMM yyyy", { locale: es })}
              </div>
            )}
            {!completed && remaining > 0 && (
              <span className="font-semibold ml-auto" style={{ color: '#818CF8' }}>
                Faltan {formatCurrency(remaining, 'COP')}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )

  if (!linked) return card
  return <Link href={`/goals/${goal.id}`}>{card}</Link>
}
