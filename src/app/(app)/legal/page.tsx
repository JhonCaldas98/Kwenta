'use client'
import { ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'

const SECTIONS = [
  {
    title: '1. Responsable del tratamiento',
    body: 'Kwenta es una aplicación de finanzas personales desarrollada por un desarrollador independiente con domicilio en Colombia. Para cualquier consulta relacionada con la privacidad de tus datos puedes escribir a: jhoncaldas09@gmail.com',
  },
  {
    title: '2. Datos que recopilamos',
    body: 'Recopilamos únicamente la información que tú proporcionas directamente:\n\n• Correo electrónico y nombre, usados para identificar tu cuenta.\n• Información financiera personal (transacciones, cuentas, préstamos, metas) que introduces tú mismo.\n• Fotografías de comprobantes que decides adjuntar a préstamos.\n• Datos de terceros que ingresas manualmente al registrar préstamos: el nombre del contacto y, opcionalmente, su teléfono o correo. Al ingresarlos declaras que cuentas con la autorización de esa persona; solo se usan para gestionar tus préstamos y nunca se comparten con fines comerciales.\n\nNo accedemos a tus contactos, micrófono, ubicación ni otros datos del dispositivo, salvo la cámara y galería cuando tú lo solicitas expresamente para agregar un comprobante.',
  },
  {
    title: '3. Almacenamiento y seguridad',
    body: 'Toda tu información financiera se guarda de forma local en tu dispositivo usando SQLite. Si tienes un plan Premium, una copia se sincroniza con servidores de Firebase (Google LLC) ubicados en Estados Unidos.\n\nTransferencia internacional: Estados Unidos no cuenta con una declaración general de nivel adecuado de protección de datos por parte de la Superintendencia de Industria y Comercio (SIC). Al activar la sincronización en la nube autorizas de forma expresa esta transferencia internacional de tus datos a Estados Unidos, conforme al artículo 26 de la Ley 1581 de 2012. Si no la activas, tus datos nunca salen de tu dispositivo.\n\nLos datos en tránsito van siempre cifrados con TLS 1.2 o superior. No vendemos, alquilamos ni compartimos tu información con terceros con fines comerciales.\n\nGestión de suscripciones: para procesar y validar tus compras usamos RevenueCat, Inc. (Estados Unidos) y la tienda de aplicaciones correspondiente. A estos proveedores se les envía un identificador de tu cuenta y datos de la transacción, con la única finalidad de gestionar tus derechos de suscripción. No reciben tu información financiera personal.',
  },
  {
    title: '4. Ley 1581 de 2012 — Protección de datos personales (Colombia)',
    body: 'De acuerdo con la Ley Estatutaria 1581 de 2012 y el Decreto Reglamentario 1377 de 2013, tienes los siguientes derechos:\n\n• Conocer, actualizar y rectificar tus datos personales.\n• Solicitar prueba de la autorización otorgada para el tratamiento.\n• Ser informado sobre el uso que se ha dado a tus datos.\n• Presentar quejas ante la Superintendencia de Industria y Comercio (SIC) por infracciones a la ley.\n• Revocar la autorización y solicitar la supresión de tus datos.\n• Acceder gratuitamente a tus datos personales.\n\nPara ejercer cualquiera de estos derechos escríbenos a jhoncaldas09@gmail.com. Atenderemos las consultas en un máximo de diez (10) días hábiles y los reclamos en un máximo de quince (15) días hábiles, conforme a los artículos 14 y 15 de la Ley 1581 de 2012.',
  },
  {
    title: '5. Finalidad del tratamiento',
    body: 'Usamos tus datos únicamente para:\n\n• Permitirte registrar y visualizar tus finanzas personales.\n• Sincronizar tus datos entre dispositivos (solo en planes de pago).\n• Enviarte notificaciones de pagos recurrentes o préstamos que configuraste tú mismo.\n• Mejorar la experiencia de la aplicación de forma anónima y agregada.',
  },
  {
    title: '6. Retención de datos',
    body: 'Conservamos tus datos mientras mantengas tu cuenta activa. Si eliminas tu cuenta, tus datos se borran de forma permanente e irreversible de nuestros servidores en un plazo máximo de 30 días. Los datos locales en tu dispositivo quedan bajo tu control y los puedes borrar desinstalando la aplicación.',
  },
  {
    title: '7. Cookies y rastreo',
    body: 'Kwenta no usa cookies de rastreo ni publicidad. Firebase puede registrar métricas de rendimiento y errores de forma anónima para ayudarnos a identificar problemas técnicos. Estos datos no contienen información financiera personal.',
  },
  {
    title: '8. Cambios a esta política',
    body: 'Podemos actualizar esta política ocasionalmente. Te notificaremos dentro de la aplicación si realizamos cambios significativos. El uso continuado de Kwenta después de los cambios implica tu aceptación de la nueva política.',
  },
  {
    title: '9. Términos de uso',
    body: 'Kwenta es una herramienta de registro personal y no constituye asesoría financiera, contable ni legal. La información que introduces es de tu exclusiva responsabilidad. No garantizamos la exactitud de cálculos basados en datos que tú ingreses.\n\nNo puedes usar Kwenta para actividades ilegales, fraudulentas ni que violen derechos de terceros. Nos reservamos el derecho de suspender cuentas que incumplan estos términos.',
  },
]

export default function LegalPage() {
  const router = useRouter()

  return (
    <div className="min-h-full">
      {/* Header */}
      <div
        className="sticky top-0 z-10 flex items-center gap-3 px-4 sm:px-6 py-4 border-b border-white/[0.06]"
        style={{ background: '#0F172A' }}
      >
        <button
          onClick={() => router.back()}
          className="flex h-8 w-8 items-center justify-center rounded-xl transition-colors hover:bg-white/[0.08]"
        >
          <ArrowLeft className="h-4 w-4 text-muted-foreground" />
        </button>
        <div>
          <h1 className="text-[15px] font-bold text-foreground">Privacidad y términos</h1>
          <p className="text-[11px] text-muted-foreground">Última actualización: junio de 2026</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {SECTIONS.map((section) => (
          <div
            key={section.title}
            className="rounded-2xl p-5"
            style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.05)' }}
          >
            <h2 className="text-sm font-bold text-foreground mb-3">{section.title}</h2>
            <p className="text-[13px] text-muted-foreground leading-relaxed whitespace-pre-line">
              {section.body}
            </p>
          </div>
        ))}

        {/* Footer */}
        <div className="pb-6 text-center space-y-1">
          <p className="text-[11px] text-muted-foreground">Kwenta · Hecho con amor en Colombia 🇨🇴</p>
          <p className="text-[11px] text-muted-foreground opacity-50">
            © {new Date().getFullYear()} Kwenta. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </div>
  )
}
