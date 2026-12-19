import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BotonWhatsapp } from './secciones/boton-whatsapp/boton-whatsapp';
import { CuentaDemoModal } from './compartido/cuenta-demo-modal/cuenta-demo-modal';
import { Encabezado } from './secciones/encabezado/encabezado';

/** El encabezado y el botón de WhatsApp son de todas las páginas; lo demás lo pone cada una (ver app.routes.ts). */
@Component({
  selector: 'app-root',
  imports: [Encabezado, RouterOutlet, BotonWhatsapp, CuentaDemoModal],
  template: `
    <app-encabezado />
    <router-outlet />
    <app-boton-whatsapp />
    <app-cuenta-demo-modal />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
