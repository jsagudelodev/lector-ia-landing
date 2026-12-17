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
  /**
   * API pública: la llaman las herramientas gratis y aparece en los ejemplos de código. En desarrollo
   * (`npm start`) las herramientas usan `urlApiLocal`.
   */
  urlApi: 'https://lectoria-130090995386.us-central1.run.app',
  /** El backend corriendo en tu máquina (`uvicorn`, puerto 8000), para probar las herramientas en local. */
  urlApiLocal: 'http://127.0.0.1:8000',
  /** Documentación de la API (/redoc). */
  urlDocumentacion: 'https://lector-ia-panel.ingeniolabs.app/redoc',
} as const;

/** Chat de WhatsApp con el primer mensaje ya escrito: quien escribe solo tiene que enviarlo. */
export function enlaceWhatsapp(): string {
  const mensaje = encodeURIComponent(`Hola, quiero probar ${SITIO.producto} con mis documentos.`);
  return `https://wa.me/${SITIO.whatsapp}?text=${mensaje}`;
}

/** `mailto:` con el asunto y el cuerpo ya escritos, para que pedir la prueba sea un solo clic. */
export function enlacePrueba(): string {
  const asunto = encodeURIComponent(`Quiero probar ${SITIO.producto}`);
  const cuerpo = encodeURIComponent(
    'Hola,\n\nMe gustaría probar el servicio.\n\nEmpresa:\nQué documentos quiero leer:\nCuántos al mes, aproximadamente:\n',
  );
  return `mailto:${SITIO.correoContacto}?subject=${asunto}&body=${cuerpo}`;
}
