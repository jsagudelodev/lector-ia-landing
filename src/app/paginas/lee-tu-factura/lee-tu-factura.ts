import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { Metadatos } from '../../compartido/metadatos';
import { SITIO } from '../../configuracion/sitio';
import { Cierre } from '../../secciones/cierre/cierre';

interface IEvidencia {
  readonly page?: number | null;
  readonly text?: string | null;
  readonly verified?: boolean;
}

interface IAviso {
  readonly code: string;
  readonly field?: string | null;
  readonly message: string;
}

interface IRevision {
  readonly recommended: boolean;
  readonly reasons: readonly string[];
}

/** Lo que devuelve `/tools/read-invoice`: el mismo resultado que el servicio da a quien tiene cuenta. */
interface IResultado {
  readonly filename: string;
  readonly provider: string;
  readonly pages: number;
  readonly data: Record<string, unknown>;
  readonly warnings: readonly IAviso[];
  readonly evidence?: Record<string, IEvidencia> | null;
  readonly review?: IRevision | null;
  readonly text_layer?: boolean | null;
}

interface ICampo {
  readonly ruta: string;
  readonly nombre: string;
  readonly valor: string;
  readonly grupo: string;
  readonly evidencia: IEvidencia | null;
}

/** Cómo se llaman, para quien los lee, los campos de la plantilla de factura. El resto se escribe en claro. */
const NOMBRES: Readonly<Record<string, string>> = {
  numero_factura: 'Número de factura',
  cufe: 'CUFE',
  fecha_emision: 'Fecha de emisión',
  fecha_vencimiento: 'Fecha de vencimiento',
  moneda: 'Moneda',
  emisor: 'Emisor',
  adquiriente: 'Adquiriente',
  nombre: 'Nombre',
  nit: 'NIT',
  ciudad: 'Ciudad',
  correo: 'Correo',
  descripcion: 'Descripción',
  codigo: 'Código',
  cantidad: 'Cantidad',
  unidad: 'Unidad',
  valor_unitario: 'Valor unitario',
  valor_total: 'Valor total',
  subtotal: 'Subtotal',
  descuentos: 'Descuentos',
  iva: 'IVA',
  impuesto_consumo: 'Impuesto al consumo',
  retencion_fuente: 'Retención en la fuente',
  retencion_iva: 'Retención de IVA',
  retencion_ica: 'Retención de ICA',
  total: 'Total',
  items: 'Ítems',
};

/** Los totales van aparte de los datos de cabecera, aunque `data` los traiga después de los ítems. */
const TOTALES = new Set(['subtotal', 'descuentos', 'iva', 'impuesto_consumo', 'retencion_fuente', 'retencion_iva', 'retencion_ica', 'total']);
/** Cómo se llama un elemento de cada lista: «Ítem 1», no «Ítems 1». */
const SINGULAR: Readonly<Record<string, string>> = { items: 'Ítem' };

function legible(clave: string): string {
  const base = NOMBRES[clave];
  if (base) {
    return base;
  }
  const texto = clave.replaceAll('_', ' ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/**
 * Herramienta gratis «Lee tu primera factura» (la única con IA): sube un PDF o una foto, sin cuenta, y mira el
 * resultado con de dónde salió cada dato. Es el producto mismo en pequeño, con topes en el servidor.
 */
interface IEscenaReel {
  readonly id: string;
  readonly etiqueta: string;
  readonly titulo: string;
  readonly subtitulo: string;
  readonly estado: 'bien' | 'revisar';
  readonly estadoTexto: string;
  readonly pdfLineas: readonly { readonly etiqueta: string; readonly valor: string; readonly resaltado?: boolean }[];
  readonly resultado: IResultado;
}

export const ESCENAS_REEL: readonly IEscenaReel[] = [
  {
    id: 'factura',
    etiqueta: 'Factura electrónica',
    titulo: 'Factura FE-1043 · Soluciones Andinas S.A.S.',
    subtitulo: 'Extracción con evidencia literal en página y validación aritmética automática.',
    estado: 'bien',
    estadoTexto: '✓ Todo cuadra · Subtotal + IVA = Total',
    pdfLineas: [
      { etiqueta: 'Documento', valor: 'FACTURA DE VENTA FE-1043', resaltado: true },
      { etiqueta: 'Emisor', valor: 'Soluciones Andinas S.A.S. · NIT 901.234.567-7', resaltado: true },
      { etiqueta: 'Subtotal', valor: '$ 1.000.000' },
      { etiqueta: 'IVA 19%', valor: '$ 190.000' },
      { etiqueta: 'Total a pagar', valor: '$ 1.190.000 COP', resaltado: true },
    ],
    resultado: {
      filename: 'factura-FE-1043.pdf',
      provider: 'gemini',
      pages: 1,
      text_layer: true,
      review: { recommended: false, reasons: [] },
      warnings: [],
      data: {
        numero_factura: 'FE-1043',
        emisor: 'Soluciones Andinas S.A.S.',
        nit: '901.234.567-7',
        subtotal: 1000000,
        iva: 190000,
        total: 1190000,
      },
      // Las claves de `evidence` son las rutas de `data`: si no coinciden, el dato queda «sin comprobar».
      evidence: {
        numero_factura: { page: 1, text: 'FE-1043', verified: true },
        emisor: { page: 1, text: 'Soluciones Andinas S.A.S.', verified: true },
        nit: { page: 1, text: '901.234.567-7', verified: true },
        subtotal: { page: 1, text: '$ 1.000.000', verified: true },
        iva: { page: 1, text: '$ 190.000', verified: true },
        total: { page: 1, text: '$ 1.190.000', verified: true },
      },
    },
  },
  {
    id: 'declaracion',
    etiqueta: 'Declaración DIAN',
    titulo: 'Declaración de importación · 14 ítems',
    subtitulo: 'Detecta automáticamente cuando un subtotal de aduana no suma con sus tributos.',
    estado: 'revisar',
    estadoTexto: '! Revisar · Total tributos difiere en $12.400',
    pdfLineas: [
      { etiqueta: 'Formulario', valor: 'DECLARACIÓN DE IMPORTACIÓN 500', resaltado: true },
      { etiqueta: 'Importador', valor: 'Importadora Pacífico S.A. · NIT 800.452.110-2', resaltado: true },
      { etiqueta: 'Valor FOB', valor: 'USD 18.450,00' },
      { etiqueta: 'Arancel + IVA', valor: '$ 21.840.000' },
      { etiqueta: 'Total liquidado', valor: '$ 21.852.400 COP', resaltado: true },
    ],
    resultado: {
      filename: 'declaracion-500.pdf',
      provider: 'gemini',
      pages: 3,
      text_layer: true,
      review: { recommended: true, reasons: ['El total liquidado difiere de la suma arancel + IVA.'] },
      warnings: [{ code: 'total_mismatch', field: 'total', message: 'La suma de arancel e IVA ($21.840.000) no coincide con el total ($21.852.400).' }],
      data: {
        formulario: 'DIM-500',
        importador: 'Importadora Pacífico S.A.',
        nit: '800.452.110-2',
        fob_usd: 18450,
        arancel_iva: 21840000,
        total_liquidado: 21852400,
      },
      evidence: {
        formulario: { page: 1, text: 'DECLARACIÓN DE IMPORTACIÓN 500', verified: true },
        importador: { page: 1, text: 'Importadora Pacífico S.A.', verified: true },
        nit: { page: 1, text: '800.452.110-2', verified: true },
        fob_usd: { page: 1, text: 'USD 18.450,00', verified: true },
        arancel_iva: { page: 2, text: '$ 21.840.000', verified: true },
        total_liquidado: { page: 3, text: '$ 21.852.400', verified: true },
      },
    },
  },
  {
    id: 'extracto',
    etiqueta: 'Extracto bancario',
    titulo: 'Extracto mensual · 48 movimientos',
    subtitulo: 'Convierte tablas de varias páginas en filas limpias listas para Excel o tu ERP.',
    estado: 'bien',
    estadoTexto: '✓ Todo cuadra · Saldo inicial + movimientos = Saldo final',
    pdfLineas: [
      { etiqueta: 'Entidad', valor: 'Banco Comercial · Cuenta Corriente *4821', resaltado: true },
      { etiqueta: 'Periodo', valor: '01/11/2026 al 30/11/2026', resaltado: true },
      { etiqueta: 'Saldo anterior', valor: '$ 42.300.000' },
      { etiqueta: 'Movimientos', valor: '48 registros consolidados' },
      { etiqueta: 'Nuevo saldo', valor: '$ 58.910.500 COP', resaltado: true },
    ],
    resultado: {
      filename: 'extracto-nov-2026.pdf',
      provider: 'gemini',
      pages: 4,
      text_layer: true,
      review: { recommended: false, reasons: [] },
      warnings: [],
      data: {
        entidad: 'Banco Comercial',
        cuenta: 'Corriente *4821',
        periodo: '2026-11',
        saldo_anterior: 42300000,
        movimientos: 48,
        nuevo_saldo: 58910500,
      },
      // Las claves son las rutas de `data` (así las busca `aplanar`). `movimientos` es un conteo que el servicio calcula,
      // no un texto que aparezca tal cual en el extracto: queda sin comprobar a propósito (5 de 6).
      evidence: {
        entidad: { page: 1, text: 'Banco Comercial', verified: true },
        cuenta: { page: 1, text: 'Cuenta Corriente *4821', verified: true },
        periodo: { page: 1, text: '01/11/2026 al 30/11/2026', verified: true },
        saldo_anterior: { page: 1, text: '$ 42.300.000', verified: true },
        nuevo_saldo: { page: 4, text: '$ 58.910.500', verified: true },
      },
    },
  },
];

@Component({
  selector: 'app-lee-tu-factura',
  imports: [Cierre],
  templateUrl: './lee-tu-factura.html',
  styleUrl: './lee-tu-factura.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeeTuFactura {
  private readonly metadatos = inject(Metadatos);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dinero = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });

  protected readonly urlRegistro = SITIO.urlRegistro;
  protected readonly resultado = signal<IResultado | null>(null);
  protected readonly escenas = ESCENAS_REEL;
  protected readonly escenaActiva = signal(0);
  protected readonly reelPausado = signal(false);
  protected readonly escena = computed(() => this.escenas[this.escenaActiva()]);
  protected readonly jsonEscena = computed(() => JSON.stringify(this.escena().resultado.data, null, 2));

  protected elegirEscena(indice: number): void {
    this.escenaActiva.set(indice);
    this.reelPausado.set(true);
  }

  protected verResultadoEjemplo(): void {
    this.resultado.set(this.escena().resultado);
  }

  protected readonly campos = computed<readonly ICampo[]>(() => {
    const r = this.resultado();
    return r ? this.aplanar(r.data, r.evidence ?? {}) : [];
  });

  /** Los campos juntos por sección (Factura, Emisor, Ítem 1…), en el orden en que vienen en `data`. */
  protected readonly grupos = computed<readonly { readonly titulo: string; readonly campos: readonly ICampo[] }[]>(() => {
    const salida: { titulo: string; campos: ICampo[] }[] = [];
    for (const campo of this.campos()) {
      const ultimo = salida.at(-1);
      if (ultimo?.titulo === campo.grupo) {
        ultimo.campos.push(campo);
      } else {
        salida.push({ titulo: campo.grupo, campos: [campo] });
      }
    }
    return salida;
  });

  /** Solo cuentan los que la evidencia marca como encontrados: un dato sin evidencia no está comprobado. */
  protected readonly comprobados = computed(() => this.campos().filter((c) => c.evidencia?.verified).length);

  constructor() {
    this.metadatos.aplicar({
      ruta: '/lee-tu-factura-gratis',
      titulo: 'Lee tu factura con IA, gratis · Lector PDF IA',
      descripcion:
        'Sube una factura en PDF o una foto y mira cada dato con la página de donde salió. Gratis, sin registrarte: pruébalo con tu propio documento.',
    });
    afterNextRender(() => {
      const id = setInterval(() => {
        if (!this.reelPausado() && !this.resultado()) {
          this.escenaActiva.update((i) => (i + 1) % this.escenas.length);
        }
      }, 4800);
      this.destroyRef.onDestroy(() => clearInterval(id));
    });
  }

  protected otra(): void {
    this.resultado.set(null);
  }

  /** `data` plano, con la evidencia de cada ruta: las claves de `evidence` son las mismas rutas (`items[0].total`). */
  private aplanar(data: Record<string, unknown>, evidencia: Record<string, IEvidencia>): ICampo[] {
    const salida: ICampo[] = [];
    const recorrer = (valor: unknown, ruta: string, grupo: string, etiqueta: string): void => {
      if (valor === null || valor === undefined || valor === '') {
        return;
      }
      if (Array.isArray(valor)) {
        valor.forEach((elemento, i) => recorrer(elemento, `${ruta}[${i}]`, `${SINGULAR[ruta] ?? etiqueta} ${i + 1}`, etiqueta));
      } else if (typeof valor === 'object') {
        for (const [clave, interno] of Object.entries(valor as Record<string, unknown>)) {
          recorrer(interno, `${ruta}.${clave}`, grupo, legible(clave));
        }
      } else {
        salida.push({
          ruta,
          nombre: etiqueta,
          valor: typeof valor === 'number' ? this.dinero.format(valor) : String(valor),
          grupo,
          evidencia: evidencia[ruta] ?? null,
        });
      }
    };
    for (const [clave, valor] of Object.entries(data)) {
      const compuesto = typeof valor === 'object' && valor !== null;
      recorrer(valor, clave, compuesto ? legible(clave) : TOTALES.has(clave) ? 'Totales' : 'Factura', legible(clave));
    }
    return salida;
  }
}
