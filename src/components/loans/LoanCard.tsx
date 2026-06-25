'use client'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/format'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { Loan, LoanContact, LoanPayment } from '@/types'

interface Props {
  loan:     Loan
  contact:  LoanContact | undefined
  payments: LoanPayment[]
}

export function LoanCard({ loan, contact, payments }: Props) {
  const paid      = payments.reduce((s, p) => s + p.amount, 0)
  const remaining = loan.totalAmount - paid
  const pct       = Math.min((paid / loan.totalAmount) * 100, 100)

  return (
    <Link href={`/loans/${loan.id}`}>
      <Card className="hover:bg-muted/30 transition-colors cursor-pointer">
        <CardContent className="pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{contact?.name ?? 'Contacto eliminado'}</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline">
                  {loan.type === 'lent' ? 'Presté' : 'Me prestaron'}
                </Badge>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(loan.startDate), 'd MMM yyyy', { locale: es })}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-semibold">{formatCurrency(remaining, loan.currency)}</p>
              <p className="text-xs text-muted-foreground">pendiente</p>
            </div>
          </div>
          <div className="w-full h-1.5 bg-muted rounded-full">
            <div
              className="h-full bg-primary rounded-full"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{formatCurrency(paid, loan.currency)} pagado</span>
            <span>de {formatCurrency(loan.totalAmount, loan.currency)}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
