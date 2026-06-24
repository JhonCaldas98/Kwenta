export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-foreground">Kwenta</h1>
          <p className="text-muted-foreground text-sm mt-1">Control de gastos personales</p>
        </div>
        {children}
      </div>
    </div>
  )
}
