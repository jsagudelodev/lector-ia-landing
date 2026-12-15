import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Metadatos } from '../../compartido/metadatos';
import { SITIO } from '../../configuracion/sitio';
import { Cierre } from '../../secciones/cierre/cierre';

@Component({
  selector: 'app-privacidad',
  imports: [Cierre],
  templateUrl: './privacidad.html',
  styleUrl: './privacidad.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrivacidadPagina {
  private readonly metadatos = inject(Metadatos);
  protected readonly sitio = SITIO;

  constructor() {
    this.metadatos.aplicar({
      ruta: '/privacidad',
      titulo: `Política de privacidad · ${SITIO.producto}`,
      descripcion:
        'Cómo tratamos tus documentos y datos personales conforme a la Ley 1581 de 2012: procesamiento sin almacenamiento permanente y retención acotada.',
    });
  }
}
