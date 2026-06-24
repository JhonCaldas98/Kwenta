'use client'
import { useKwentaData } from '@/providers/FirestoreProvider'
import type { SavingGoal, GoalContribution } from '@/types'

export function useGoals() {
  const { state, mutate } = useKwentaData()

  async function addGoal(goal: SavingGoal) {
    await mutate<SavingGoal>('savingGoals', (prev) => [...prev, goal])
  }

  async function updateGoal(updated: SavingGoal) {
    await mutate<SavingGoal>('savingGoals', (prev) =>
      prev.map((g) => (g.id === updated.id ? updated : g))
    )
  }

  async function addContribution(contribution: GoalContribution) {
    await mutate<GoalContribution>('goalContributions', (prev) => [...prev, contribution])

    // Actualizar currentAmount en la meta
    await mutate<SavingGoal>('savingGoals', (prev) =>
      prev.map((g) =>
        g.id === contribution.goalId
          ? { ...g, currentAmount: g.currentAmount + contribution.amount }
          : g
      )
    )
  }

  return {
    goals: state.savingGoals,
    contributions: state.goalContributions,
    loading: state.loading.savingGoals || state.loading.goalContributions,
    addGoal,
    updateGoal,
    addContribution,
  }
}
