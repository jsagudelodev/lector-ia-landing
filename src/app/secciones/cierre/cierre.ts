import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Revelar } from '../../compartido/revelar';
import { SITIO, enlaceWhatsapp } from '../../configuracion/sitio';

/** El llamado final a crear la cuenta gratis y el pie de página. */
@Component({
  selector: 'app-cierre',
  imports: [Revelar],
  templateUrl: './cierre.html',
  styleUrl: './cierre.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cierre {
  protected readonly sitio = SITIO;
  protected readonly enlaceCuentaFree = SITIO.urlRegistro;
  protected readonly enlaceWhatsapp = enlaceWhatsapp();
  protected readonly anio = new Date().getFullYear();
}
