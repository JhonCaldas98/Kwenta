import { BalanceSummary } from '@/components/dashboard/BalanceSummary'
import { ExpenseChart } from '@/components/dashboard/ExpenseChart'
import { RecentTransactions } from '@/components/dashboard/RecentTransactions'
import { GoalsSummary } from '@/components/dashboard/GoalsSummary'
import { UpcomingPayments } from '@/components/dashboard/UpcomingPayments'

export default function DashboardPage() {
  const now  = new Date()
  const hour = now.getHours()
  const greeting = hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-5 sm:px-6 sm:py-6 space-y-4">

      {/* Header */}
      <div>
        <p className="text-sm text-muted-foreground">{greeting} 👋</p>
        <h1 className="text-xl sm:text-[22px] font-bold tracking-tight text-foreground mt-0.5">
          Tu resumen financiero
        </h1>
      </div>

      {/* Hero balance */}
      <BalanceSummary />

      {/* Accesos rápidos */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { href: '/transactions/new', label: 'Movimiento', emoji: '💸' },
          { href: '/loans/new',        label: 'Préstamo',   emoji: '🤝' },
          { href: '/goals/new',        label: 'Meta',       emoji: '🎯' },
          { href: '/reports',          label: 'Reportes',   emoji: '📊' },
        ].map(({ href, label, emoji }) => (
          <a
            key={href}
            href={href}
            className="flex flex-col items-center gap-1 sm:gap-1.5 rounded-xl sm:rounded-2xl py-3 sm:py-3.5 text-center transition-all hover:brightness-110 active:scale-95"
            style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.05)' }}
          >
            <span className="text-lg sm:text-xl leading-none">{emoji}</span>
            <span className="text-[10px] sm:text-[11px] font-bold text-muted-foreground leading-tight">{label}</span>
          </a>
        ))}
      </div>

      {/* Gráfico de gastos */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.05)' }}
      >
        <div className="px-4 sm:px-5 pt-4 sm:pt-5 pb-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            Distribución
          </p>
          <p className="text-base font-bold text-foreground mt-0.5">Gastos del mes</p>
        </div>
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 sm:pt-4">
          <ExpenseChart />
        </div>
      </div>

      {/* Últimas transacciones */}
      <RecentTransactions />

      {/* 2 columnas: Metas + Próximos pagos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <GoalsSummary />
        <UpcomingPayments />
      </div>

    </div>
  )
}
