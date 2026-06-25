'use client'
import { GoalForm } from '@/components/goals/GoalForm'

export default function NewGoalPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Nueva meta</h1>
      <GoalForm />
    </div>
  )
}
