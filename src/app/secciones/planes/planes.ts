import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Revelar } from '../../compartido/revelar';
import { enlaceWhatsapp } from '../../configuracion/sitio';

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
  protected readonly enlaceVolumen = enlaceWhatsapp('Hola, tengo un volumen alto de documentos y quiero armar un plan a mi medida.');

  protected enlaceDe(plan: IPlan): string {
    return enlaceWhatsapp(plan.mensaje);
  }

  // Sin «página de más»: el servicio no cobra excedente todavía (BL-35). Al acabarse la cuota, espera al
  // mes siguiente o a un cambio de plan.
  protected readonly planes: readonly IPlan[] = [
    {
      nombre: 'Free',
      mensaje: 'Hola, quiero crear mi cuenta gratis de Lector PDF IA.',
      precio: 'Gratis',
      nota: '20 páginas al mes, para siempre',
      descripcion: 'Para probar con tus propios documentos, sin fecha de vencimiento.',
      incluye: [
        'Desde el panel, sin programar',
        'Plantillas en 1 clic o desde texto',
        'Facturas en XML sin descontar páginas',
        'Sin tarjeta de crédito',
      ],
      accion: 'Crear mi cuenta gratis',
      destacado: false,
    },
    {
      nombre: 'Starter',
      mensaje: 'Hola, quiero empezar con el plan Starter de Lector PDF IA.',
      precio: '$30.000 COP / mes',
      nota: '400 páginas al mes',
      descripcion: 'Para quien procesa facturas cada semana: lotes, Excel listo para tu ERP y la API.',
      incluye: [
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
      precio: '$100.000 COP / mes',
      nota: '2.000 páginas al mes',
      descripcion: 'Para empresas con mucho volumen, webhooks y entornos de prueba.',
      incluye: [
        'Todo lo del plan Starter',
        'Cinco veces las páginas de Starter',
        'Keys de prueba (sandbox) sin costo',
        'Mayor concurrencia (60 solicitudes por minuto)',
      ],
      accion: 'Empezar con Pro',
      destacado: false,
    },
  ];
}
