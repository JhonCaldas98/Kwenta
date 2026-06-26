'use client'
import Link from 'next/link'
import { Plus, Flag, CheckCircle2 } from 'lucide-react'
import { useGoals } from '@/hooks/useGoals'
import { GoalCard } from '@/components/goals/GoalCard'
import { formatCurrency } from '@/lib/format'

function SkeletonCard() {
  return (
    <div className="rounded-2xl overflow-hidden animate-pulse" style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="h-1 bg-white/10" />
      <div className="px-5 py-4 space-y-3">
        <div className="h-4 w-40 rounded-full bg-white/10" />
        <div className="h-2 rounded-full bg-white/08" />
        <div className="flex justify-between">
          <div className="h-3 w-20 rounded-full bg-white/10" />
          <div className="h-3 w-24 rounded-full bg-white/06" />
        </div>
      </div>
    </div>
  )
}

export default function GoalsPage() {
  const { goals, loading } = useGoals()

  const active    = goals.filter((g) => g.currentAmount < g.targetAmount)
  const completed = goals.filter((g) => g.currentAmount >= g.targetAmount)

  const totalTarget  = active.reduce((s, g) => s + g.targetAmount, 0)
  const totalSaved   = active.reduce((s, g) => s + g.currentAmount, 0)
  const overallPct   = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-5 sm:px-6 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Ahorro</p>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mt-0.5">Metas</h1>
        </div>
        <Link
          href="/goals/new"
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110 active:scale-95"
          style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
        >
          <Plus className="h-4 w-4" /> Nueva
        </Link>
      </div>

      {/* Resumen (solo si hay metas activas) */}
      {!loading && active.length > 0 && (
        <div
          className="relative rounded-2xl overflow-hidden p-4 sm:p-5"
          style={{ background: 'linear-gradient(135deg, #1E293B, #0F172A)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                Progreso total · {active.length} {active.length === 1 ? 'meta' : 'metas'}
              </p>
              <p className="text-2xl font-black text-foreground mt-1">
                {formatCurrency(totalSaved, 'COP')}
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  de {formatCurrency(totalTarget, 'COP')}
                </span>
              </p>
            </div>
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl text-xl font-black"
              style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)', color: 'white' }}
            >
              {overallPct}%
            </div>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(0,0,0,0.3)' }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${overallPct}%`, background: 'linear-gradient(90deg, #6366F1, #818CF8)' }}
            />
          </div>
        </div>
      )}

      {/* Lista */}
      {loading ? (
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : goals.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-16 rounded-2xl gap-3"
          style={{ background: '#1E293B', border: '1px dashed rgba(255,255,255,0.08)' }}
        >
          <Flag className="h-10 w-10 text-white/10" />
          <p className="text-sm text-muted-foreground text-center">
            Sin metas de ahorro.<br />¡Crea una y empieza a ahorrar!
          </p>
          <Link
            href="/goals/new"
            className="mt-1 px-4 py-2 rounded-xl text-sm font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
          >
            Crear meta
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {active.length > 0 && (
            <div className="space-y-2.5">
              {active.map((g) => <GoalCard key={g.id} goal={g} />)}
            </div>
          )}

          {completed.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 pt-2">
                <CheckCircle2 className="h-4 w-4 text-green-400" />
                <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                  Alcanzadas
                </p>
              </div>
              {completed.map((g) => <GoalCard key={g.id} goal={g} />)}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
