'use client'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { GoalForm } from '@/components/goals/GoalForm'

export default function NewGoalPage() {
  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-5 sm:px-6 sm:py-6 space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/goals"
          className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-white/[0.06]"
          style={{ border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <ArrowLeft className="h-4 w-4 text-muted-foreground" />
        </Link>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Ahorro</p>
          <h1 className="text-lg font-bold tracking-tight text-foreground mt-0.5">Nueva meta</h1>
        </div>
      </div>

      <div
        className="rounded-2xl overflow-hidden"
        style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div className="px-4 sm:px-6 py-5 sm:py-6">
          <GoalForm />
        </div>
      </div>
    </div>
  )
}
