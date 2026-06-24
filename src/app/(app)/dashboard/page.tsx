import { BalanceSummary } from '@/components/dashboard/BalanceSummary'
import { ExpenseChart } from '@/components/dashboard/ExpenseChart'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function DashboardPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Inicio</h1>
      <BalanceSummary />
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Gastos del mes por categoria</CardTitle>
        </CardHeader>
        <CardContent>
          <ExpenseChart />
        </CardContent>
      </Card>
    </div>
  )
}
