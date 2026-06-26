'use client'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { LoanForm } from '@/components/loans/LoanForm'

export default function NewLoanPage() {
  const router = useRouter()
  return (
    <div className="min-h-full">
      <div
        className="sticky top-0 z-10 flex items-center gap-3 px-4 sm:px-6 py-4 border-b border-white/[0.06]"
        style={{ background: '#0F172A' }}
      >
        <button
          onClick={() => router.push('/loans')}
          className="flex h-8 w-8 items-center justify-center rounded-xl transition-colors hover:bg-white/[0.08]"
        >
          <ArrowLeft className="h-4 w-4 text-muted-foreground" />
        </button>
        <div>
          <h1 className="text-[15px] font-bold text-foreground">Nuevo préstamo</h1>
          <p className="text-xs text-muted-foreground">Registra lo que prestas o debes</p>
        </div>
      </div>
      <div className="px-4 sm:px-6 py-5 sm:py-6 max-w-2xl mx-auto">
        <LoanForm />
      </div>
    </div>
  )
}
