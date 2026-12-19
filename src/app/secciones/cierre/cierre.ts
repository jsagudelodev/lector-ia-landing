import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CuentaDemoService } from '../../compartido/cuenta-demo.service';
import { Revelar } from '../../compartido/revelar';
import { MENSAJE_CUENTA_FREE, SITIO, enlaceWhatsapp } from '../../configuracion/sitio';

/** El llamado final a pedir la prueba y el pie de página. */
@Component({
  selector: 'app-cierre',
  imports: [Revelar],
  templateUrl: './cierre.html',
  styleUrl: './cierre.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cierre {
  protected readonly demo = inject(CuentaDemoService);
  protected readonly sitio = SITIO;
  protected readonly enlaceCuentaFree = enlaceWhatsapp(MENSAJE_CUENTA_FREE);
  protected readonly enlaceWhatsapp = enlaceWhatsapp();
  protected readonly anio = new Date().getFullYear();
}
