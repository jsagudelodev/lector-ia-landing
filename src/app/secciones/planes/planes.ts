import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CuentaDemoService } from '../../compartido/cuenta-demo.service';
import { Revelar } from '../../compartido/revelar';
import { MENSAJE_CUENTA_FREE, enlaceWhatsapp } from '../../configuracion/sitio';

interface IPlan {
  readonly nombre: string;
  /** Primer mensaje del chat de WhatsApp: así sabemos qué plan quiere quien escribe. */
  readonly mensaje: string;
  readonly precio: string;
  /** Lo que va debajo del precio: el equivalente en pesos y el costo de la página de más. */
  readonly nota?: string;
  readonly descripcion: string;
  readonly incluye: readonly string[];
  readonly accion: string;
  readonly destacado: boolean;
}

/**
 * Planes comerciales alineados con la tabla `plans` del backend (`free`, `starter`, `pro`), en pesos colombianos:
 * `Free` (20 pág./mes, gratis), `Starter` (400 pág./mes, COP 30.000) y `Pro` (2.000 pág./mes, COP 100.000).
 *
 * `lector-ia-backend/backend/tests/test_planes_publicados.py` valida que las cuotas por defecto y el
 * catálogo `DEFAULT_PLANS` coincidan con lo publicado aquí.
 */
@Component({
  selector: 'app-planes',
  imports: [Revelar],
  templateUrl: './planes.html',
  styleUrl: './planes.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Planes {
  protected readonly demo = inject(CuentaDemoService);
  protected readonly enlaceVolumen = enlaceWhatsapp('Hola, tengo un volumen alto de documentos y quiero armar un plan a mi medida.');

  protected enlaceDe(plan: IPlan): string {
    return enlaceWhatsapp(plan.mensaje);
  }

  // Sin «página de más»: el servicio no cobra excedente todavía (BL-35). Al acabarse la cuota, espera al
  // mes siguiente o a un cambio de plan.
  protected readonly planes: readonly IPlan[] = [
    {
      nombre: 'Free',
      mensaje: MENSAJE_CUENTA_FREE,
      precio: '$0 COP',
      nota: '40 créditos al mes, para siempre',
      descripcion: 'Para pruebas iniciales con documentos no confidenciales, sin fecha de vencimiento.',
      incluye: [
        'Hasta 15 MB y 5 págs por documento · hasta 3 plantillas',
        'Desde el panel, sin programar',
        'Plantillas en 1 clic o desde texto',
        'Facturas en XML sin descontar créditos',
        'Uso recomendado solo para pruebas y documentos no confidenciales',
      ],
      accion: 'Pedir cuenta demo gratis',
      destacado: false,
    },
    {
      nombre: 'Starter',
      mensaje: 'Hola, quiero empezar con el plan Starter de Lector PDF IA.',
      precio: '$19.900 COP / mes',
      nota: '300 créditos al mes',
      descripcion: 'Para quien procesa facturas cada semana: lotes, Excel listo para tu ERP y la API.',
      incluye: [
        'Hasta 15 MB y 25 págs por documento · plantillas ilimitadas',
        'Carga por lotes (hasta 50 documentos)',
        'Excel consolidado y visor editable',
        'API REST y webhooks, con reintentos automáticos',
        'Plantillas propias, validación contable y envío por correo',
      ],
      accion: 'Empezar con Starter',
      destacado: true,
    },
    {
      nombre: 'Pro',
      mensaje: 'Hola, quiero empezar con el plan Pro de Lector PDF IA.',
      precio: '$59.900 COP / mes',
      nota: '2.000 créditos al mes',
      descripcion: 'Para empresas con mucho volumen, webhooks y entornos de prueba.',
      incluye: [
        'Hasta 50 MB y 50 págs por documento · plantillas ilimitadas',
        'Todo lo del plan Starter',
        'Más de 6 veces los créditos de Starter',
        'Keys de prueba (sandbox) sin costo',
        'Mayor concurrencia (60 solicitudes por minuto)',
      ],
      accion: 'Empezar con Pro',
      destacado: false,
    },
  ];
}
