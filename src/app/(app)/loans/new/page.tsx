import { LoanForm } from '@/components/loans/LoanForm'

export default function NewLoanPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Nuevo préstamo</h1>
      <LoanForm />
    </div>
  )
}
