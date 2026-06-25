'use client'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/format'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { SavingGoal } from '@/types'

interface Props {
  goal: SavingGoal
  /** When true, wraps the card in a Link to the detail page */
  linked?: boolean
}

export function GoalCard({ goal, linked = true }: Props) {
  const pct       = goal.targetAmount > 0 ? Math.min((goal.currentAmount / goal.targetAmount) * 100, 100) : 0
  const completed = goal.currentAmount >= goal.targetAmount

  const content = (
    <Card className={linked ? 'hover:bg-muted/30 transition-colors cursor-pointer' : undefined}>
      <CardContent className="pt-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="font-medium">{goal.name}</p>
          <div className="flex items-center gap-2">
            {completed && (
              <Badge variant="default" className="text-xs bg-green-600 hover:bg-green-600">
                Meta alcanzada
              </Badge>
            )}
            <p className="text-sm text-muted-foreground">{Math.round(pct)}%</p>
          </div>
        </div>

        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${pct}%`,
              backgroundColor: completed ? '#16a34a' : 'hsl(var(--primary))',
            }}
          />
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-green-400 font-medium">
            {formatCurrency(goal.currentAmount, 'COP')}
          </span>
          <span className="text-muted-foreground">
            de {formatCurrency(goal.targetAmount, 'COP')}
          </span>
        </div>

        {goal.deadline && (
          <p className="text-xs text-muted-foreground">
            Fecha límite: {format(new Date(goal.deadline), 'd MMM yyyy', { locale: es })}
          </p>
        )}
      </CardContent>
    </Card>
  )

  if (!linked) return content

  return <Link href={`/goals/${goal.id}`}>{content}</Link>
}
