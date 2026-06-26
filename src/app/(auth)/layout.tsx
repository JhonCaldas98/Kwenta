export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 relative overflow-hidden">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-48 -left-24 w-[500px] h-[500px] rounded-full blur-[120px]"
          style={{ background: 'rgba(99,102,241,0.10)' }}
        />
        <div
          className="absolute -bottom-48 -right-24 w-[500px] h-[500px] rounded-full blur-[120px]"
          style={{ background: 'rgba(76,29,149,0.12)' }}
        />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Logo + marca */}
        <div className="mb-8 text-center">
          <div
            className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 text-white text-2xl font-black shadow-xl"
            style={{ background: 'linear-gradient(135deg, #6366F1 0%, #4C1D95 100%)' }}
          >
            K
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Kwenta</h1>
          <p className="text-muted-foreground text-sm mt-1">Control de gastos personales</p>
        </div>
        {children}
      </div>
    </div>
  )
}
