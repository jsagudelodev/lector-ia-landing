import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Revelar } from '../../compartido/revelar';
import { SITIO, enlaceWhatsapp } from '../../configuracion/sitio';

interface IPlan {
  readonly nombre: string;
  /** Primer mensaje del chat de WhatsApp: así sabemos qué plan quiere quien escribe. El Free no lo usa: va al registro. */
  readonly mensaje?: string;
  readonly precio: string;
  /** Lo que va debajo del precio: el equivalente en pesos y el costo de la página de más. */
  readonly nota?: string;
  readonly descripcion: string;
  /** Título de la lista: «Incluye:» en el primer plan y «Todo lo del plan X, y además:» en los demás. */
  readonly tituloLista: string;
  readonly incluye: readonly string[];
  readonly accion: string;
  readonly destacado: boolean;
}

/**
 * Planes comerciales alineados con la tabla `plans` del backend (`free`, `starter`, `pro`), en pesos colombianos:
 * `Free` (50 pág./mes, gratis), `Starter` (500 pág./mes, COP 19.900) y `Pro` (3.000 pág./mes, COP 59.900).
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
  protected readonly urlRegistro = SITIO.urlRegistro;
  protected readonly enlaceVolumen = enlaceWhatsapp('Hola, tengo un volumen alto de documentos y quiero armar un plan a mi medida.');

  protected enlaceDe(plan: IPlan): string {
    return enlaceWhatsapp(plan.mensaje);
  }

  /**
   * Lo que da cualquier plan: ninguna de estas funciones se corta por plan en el servicio (el Excel, la validación,
   * el correo del resultado y la API no consultan el plan). Lo que sí cambia por plan está en las tarjetas.
   */
  protected readonly todosIncluyen: readonly { readonly titulo: string; readonly texto: string }[] = [
    {
      titulo: 'Lee como una persona',
      texto: 'PDF, fotos de celular y escaneos: ve texto, tablas, sellos y la disposición de la página.',
    },
    {
      titulo: 'Cada dato dice de dónde salió',
      texto: 'La página y el texto exacto, comprobado contra el documento y resaltado sobre el PDF en el panel.',
    },
    {
      titulo: 'Te avisa cuando algo no cuadra',
      texto: 'Revisa totales, impuestos, líneas, el dígito del NIT y las fechas, y dice cuándo conviene que lo mire una persona.',
    },
    {
      titulo: 'Factura electrónica sin IA',
      texto: 'El XML de la DIAN se lee exacto, en milisegundos y sin descontar créditos.',
    },
    {
      titulo: '28 plantillas listas, o la tuya',
      texto: 'Colombia, Ecuador y México. O pega el JSON que esperas recibir y el servicio lo llena.',
    },
    {
      titulo: 'JSON, Excel o tu correo',
      texto: 'Descarga el resultado, o envíatelo para reenviarlo a quien lo necesite.',
    },
    {
      titulo: 'Panel sin programar, y API REST',
      texto: 'Explorador de la API, colección de Postman y keys de prueba (sandbox) sin gastar créditos.',
    },
    {
      titulo: 'Sin cobro doble',
      texto: 'El mismo documento no cuenta dos veces, y repetir una solicitud con Idempotency-Key devuelve lo mismo.',
    },
  ];

  // Sin «página de más»: el servicio no cobra excedente todavía (BL-35). Al acabarse la cuota, espera al
  // mes siguiente o a un cambio de plan.
  protected readonly planes: readonly IPlan[] = [
    {
      nombre: 'Free',
      precio: '$0 COP',
      nota: '50 créditos al mes, para siempre',
      descripcion: 'Para pruebas iniciales con documentos no confidenciales, sin fecha de vencimiento.',
      tituloLista: 'Incluye:',
      incluye: [
        'Documentos de hasta 15 MB y 20 págs',
        'Hasta 3 plantillas, en 1 clic o desde texto',
        '10 solicitudes por minuto',
        'Desde el panel o por API REST (con keys de prueba sandbox)',
        'Facturas en XML sin descontar créditos',
        'Uso recomendado solo para pruebas y documentos no confidenciales',
      ],
      accion: 'Crear mi cuenta gratis',
      destacado: false,
    },
    {
      nombre: 'Starter',
      mensaje: 'Hola, quiero empezar con el plan Starter de Lector PDF IA.',
      precio: '$19.900 COP / mes',
      nota: '500 créditos al mes',
      descripcion: 'Para quien procesa facturas cada semana: más páginas, plantillas sin tope y webhooks que reintentan.',
      tituloLista: 'Todo lo del plan Free, y además:',
      incluye: [
        'Documentos de hasta 100 págs (Free: 20)',
        'Plantillas ilimitadas (Free: hasta 3)',
        '20 solicitudes por minuto (Free: 10)',
        'Webhooks con reintentos automáticos',
      ],
      accion: 'Empezar con Starter',
      destacado: true,
    },
    {
      nombre: 'Pro',
      mensaje: 'Hola, quiero empezar con el plan Pro de Lector PDF IA.',
      precio: '$59.900 COP / mes',
      nota: '3.000 créditos al mes',
      descripcion: 'Para empresas con mucho volumen: lotes, documentos más grandes y más velocidad.',
      tituloLista: 'Todo lo del plan Starter, y además:',
      incluye: [
        'Carga por lotes (hasta 50 documentos)',
        'Cero retención: no guardamos tus documentos ni resultados (en Free y Starter se borran a las 24 horas)',
        '6 veces los créditos de Starter',
        'Documentos de hasta 300 págs y 50 MB (Starter: 100 págs y 15 MB)',
        '60 solicitudes por minuto (Starter: 20)',
      ],
      accion: 'Empezar con Pro',
      destacado: false,
    },
  ];
}
