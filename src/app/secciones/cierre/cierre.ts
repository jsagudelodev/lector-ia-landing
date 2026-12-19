import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IconoWhatsapp } from '../../compartido/icono-whatsapp';
import { Revelar } from '../../compartido/revelar';
import { MENSAJE_CUENTA_FREE, SITIO, enlaceWhatsapp } from '../../configuracion/sitio';

/** El llamado final a pedir la prueba y el pie de página. */
@Component({
  selector: 'app-cierre',
  imports: [Revelar, IconoWhatsapp],
  templateUrl: './cierre.html',
  styleUrl: './cierre.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cierre {
  protected readonly sitio = SITIO;
  protected readonly enlaceCuentaFree = enlaceWhatsapp(MENSAJE_CUENTA_FREE);
  protected readonly enlaceWhatsapp = enlaceWhatsapp();
  protected readonly anio = new Date().getFullYear();
}
