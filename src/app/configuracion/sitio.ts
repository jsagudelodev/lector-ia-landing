/**
 * Datos del sitio que cambian con el despliegue. Todo lo provisional vive aquí, para cambiarlo en un
 * solo lugar cuando haya dominio propio.
 */
export const SITIO = {
  producto: 'Lector PDF IA',
  empresa: 'Ingenio',
  /**
   * Dirección pública de esta landing, sin barra final. La usan las etiquetas para redes, que exigen
   * URL absolutas. PENDIENTE: el dominio propio; también va en public/robots.txt y public/sitemap.xml.
   */
  urlSitio: 'https://lector-api.ingeniolabs.app',
  /** Correo que recibe las solicitudes de prueba. PENDIENTE: el del dominio propio. */
  correoContacto: 'jsagudelodev@gmail.com',
  /** WhatsApp de ventas, con indicativo de país y sin signos: es el formato de `wa.me`. */
  whatsapp: '573017657712',
  /** Panel web del cliente. */
  urlPanel: 'https://lector-ia-panel.ingeniolabs.app',
  /** Alta de la cuenta gratis: el registro público del panel. Todos los botones de «crear cuenta» van aquí. */
  urlRegistro: 'https://lector-ia-panel.ingeniolabs.app/registro',
  /**
   * API pública: la llaman las herramientas gratis y aparece en los ejemplos de código. En desarrollo
   * (`npm start`) las herramientas usan `urlApiLocal`.
   */
  urlApi: 'https://lector-ia-api.ingeniolabs.app',
  /** El backend corriendo en tu máquina (`uvicorn`, puerto 8000), para probar las herramientas en local. */
  urlApiLocal: 'http://127.0.0.1:8000',
  /**
   * Clave PÚBLICA del captcha de Cloudflare Turnstile (la secreta vive solo en el backend, `TURNSTILE_SECRET_KEY`).
   * Vacía = el formulario de cuenta demo no muestra captcha. Pásala aquí ANTES de activar la clave secreta en el
   * backend, o el formulario dejará de aceptar solicitudes. Para probar en local, Cloudflare publica la clave
   * `1x00000000000000000000AA` (siempre pasa).
   */
  turnstileClaveSitio: '',
  /** Documentación de la API (/redoc). */
  urlDocumentacion: 'https://lector-ia-panel.ingeniolabs.app/redoc',
} as const;

/** Lo que se escribe al pedir la cuenta del plan Free: el mismo mensaje en todos los botones, para saber de dónde viene. */
export const MENSAJE_CUENTA_FREE = 'Hola, quiero crear mi cuenta gratis de Lector PDF IA.';

/** Chat de WhatsApp con el primer mensaje ya escrito: quien escribe solo tiene que enviarlo. */
export function enlaceWhatsapp(mensaje = `Hola, quiero probar ${SITIO.producto} con mis documentos.`): string {
  return `https://wa.me/${SITIO.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}

