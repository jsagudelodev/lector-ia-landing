import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { descargarArchivo } from '../../compartido/api-herramientas';
import { CuentaDemoService } from '../../compartido/cuenta-demo.service';
import { Metadatos } from '../../compartido/metadatos';
import { Cierre } from '../../secciones/cierre/cierre';

const MAX_ARCHIVOS = 30;
const NOMBRE_POR_DEFECTO = 'documento-unido.pdf';

interface IResultadoUnion {
  readonly archivos: number;
  readonly paginas: number;
  readonly nombreArchivo: string;
  readonly blob: Blob;
}

/**
 * Herramienta gratuita «Unir PDFs» (`/unir-pdf-gratis`).
 *
 * Se ejecuta 100 % en el navegador usando `pdf-lib`: los documentos no se suben a ningún servidor,
 * no consume IA ni cuota y permite reordenar archivos antes de descargar el PDF combinado.
 */
@Component({
  selector: 'app-unir-pdf',
  imports: [Cierre],
  templateUrl: './unir-pdf.html',
  styleUrl: './unir-pdf.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UnirPdf {
  private readonly metadatos = inject(Metadatos);
  protected readonly demo = inject(CuentaDemoService);

  protected readonly maxArchivos = MAX_ARCHIVOS;
  protected readonly archivos = signal<readonly File[]>([]);
  protected readonly arrastrando = signal(false);
  protected readonly procesando = signal(false);
  protected readonly descartados = signal(0);
  protected readonly error = signal<string | null>(null);
  protected readonly nombreSalida = signal(NOMBRE_POR_DEFECTO);
  protected readonly resultado = signal<IResultadoUnion | null>(null);

  protected readonly puedeUnir = computed(() => this.archivos().length >= 2 && !this.procesando());
  protected readonly pesoTotal = computed(() => {
    const bytes = this.archivos().reduce((acc, f) => acc + f.size, 0);
    return this.formatearTamano(bytes);
  });

  constructor() {
    this.metadatos.aplicar({
      ruta: '/unir-pdf-gratis',
      titulo: 'Unir PDFs gratis en tu navegador · Lector PDF IA',
      descripcion:
        'Combina varios PDFs en un solo archivo al instante y en el orden que necesites. 100 % en tu navegador, sin subir documentos ni registrarte.',
    });
  }

  protected alElegir(evento: Event): void {
    const entrada = evento.target as HTMLInputElement;
    this.agregar(entrada.files);
    entrada.value = '';
  }

  protected alArrastrar(evento: DragEvent, encima: boolean): void {
    evento.preventDefault();
    this.arrastrando.set(encima);
  }

  protected alSoltar(evento: DragEvent): void {
    evento.preventDefault();
    this.arrastrando.set(false);
    this.agregar(evento.dataTransfer?.files ?? null);
  }

  protected mover(indice: number, delta: -1 | 1): void {
    const destino = indice + delta;
    this.archivos.update((lista) => {
      if (destino < 0 || destino >= lista.length) {
        return lista;
      }
      const copia = [...lista];
      [copia[indice], copia[destino]] = [copia[destino], copia[indice]];
      return copia;
    });
    this.resultado.set(null);
  }

  protected quitar(indice: number): void {
    this.archivos.update((lista) => lista.filter((_, i) => i !== indice));
    this.resultado.set(null);
    this.error.set(null);
  }

  protected limpiar(): void {
    this.archivos.set([]);
    this.descartados.set(0);
    this.error.set(null);
    this.resultado.set(null);
  }

  protected formatearTamano(bytes: number): string {
    if (bytes < 1024 * 1024) {
      return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  protected volverADescargar(): void {
    const r = this.resultado();
    if (r) {
      descargarArchivo(r.blob, r.nombreArchivo);
    }
  }

  protected async unir(): Promise<void> {
    if (!this.puedeUnir()) {
      return;
    }
    this.procesando.set(true);
    this.error.set(null);
    this.resultado.set(null);

    try {
      const { PDFDocument } = await import('pdf-lib');
      const destino = await PDFDocument.create();
      let totalPaginas = 0;

      for (const archivo of this.archivos()) {
        try {
          const bytes = await archivo.arrayBuffer();
          const origen = await PDFDocument.load(bytes);
          const paginas = await destino.copyPages(origen, origen.getPageIndices());
          for (const pagina of paginas) {
            destino.addPage(pagina);
          }
          totalPaginas += paginas.length;
        } catch {
          this.error.set(
            `No se pudo leer «${archivo.name}». Verifica que sea un PDF válido y que no esté protegido con contraseña.`,
          );
          return;
        }
      }

      const salidaBytes = await destino.save();
      const blob = new Blob([new Uint8Array(salidaBytes)], { type: 'application/pdf' });
      const nombreLimpio = this.normalizarNombre(this.nombreSalida());

      descargarArchivo(blob, nombreLimpio);
      this.resultado.set({
        archivos: this.archivos().length,
        paginas: totalPaginas,
        nombreArchivo: nombreLimpio,
        blob,
      });
    } catch {
      this.error.set('Ocurrió un problema al unir los PDFs. Intenta de nuevo con archivos válidos.');
    } finally {
      this.procesando.set(false);
    }
  }

  private agregar(entrantes: FileList | null): void {
    if (!entrantes || entrantes.length === 0) {
      return;
    }
    const todos = Array.from(entrantes);
    const pdfs = todos.filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'),
    );
    this.descartados.set(todos.length - pdfs.length);
    if (pdfs.length === 0) {
      return;
    }
    this.error.set(null);
    this.resultado.set(null);
    this.archivos.update((actual) => [...actual, ...pdfs].slice(0, MAX_ARCHIVOS));
  }

  private normalizarNombre(valor: string): string {
    const limpio = valor.trim().replace(/[\\/:*?"<>|]/g, '');
    if (!limpio) {
      return NOMBRE_POR_DEFECTO;
    }
    return limpio.toLowerCase().endsWith('.pdf') ? limpio : `${limpio}.pdf`;
  }
}
