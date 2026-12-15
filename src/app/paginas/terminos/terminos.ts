import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Metadatos } from '../../compartido/metadatos';
import { SITIO } from '../../configuracion/sitio';
import { Cierre } from '../../secciones/cierre/cierre';

@Component({
  selector: 'app-terminos',
  imports: [Cierre],
  templateUrl: './terminos.html',
  styleUrl: './terminos.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TerminosPagina {
  private readonly metadatos = inject(Metadatos);
  protected readonly sitio = SITIO;

  constructor() {
    this.metadatos.aplicar({
      ruta: '/terminos',
      titulo: `Términos del servicio · ${SITIO.producto}`,
      descripcion:
        'Condiciones de uso de Lector PDF IA y sus herramientas gratuitas: planes, conteo de páginas, validación humana y uso aceptable.',
    });
  }
}
