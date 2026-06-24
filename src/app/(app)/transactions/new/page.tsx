'use client'
import { useRouter } from 'next/navigation'
import { TransactionForm } from '@/components/transactions/TransactionForm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function NewTransactionPage() {
  const router = useRouter()

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Nuevo movimiento</h1>
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle className="text-base">Detalles del movimiento</CardTitle>
        </CardHeader>
        <CardContent>
          <TransactionForm onSuccess={() => router.push('/transactions')} />
        </CardContent>
      </Card>
    </div>
  )
}
