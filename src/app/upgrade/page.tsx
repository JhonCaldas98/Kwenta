import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

export default function UpgradePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <CardTitle className="text-2xl">Kwenta Premium</CardTitle>
          <CardDescription>
            La versión web de Kwenta requiere un plan Premium activo.
            Actualiza tu plan desde la app móvil para acceder.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="text-sm text-muted-foreground space-y-1 text-left list-disc list-inside">
            <li>Acceso completo desde la web</li>
            <li>Sincronización automática con el móvil</li>
            <li>Todos los módulos: cuentas, préstamos, metas, reportes</li>
          </ul>
          <p className="text-xs text-muted-foreground">
            Actualiza tu plan en la app Kwenta → Configuración → Plan
          </p>
          <Link href="/login">
            <Button variant="outline" className="w-full">
              Volver al inicio de sesión
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
