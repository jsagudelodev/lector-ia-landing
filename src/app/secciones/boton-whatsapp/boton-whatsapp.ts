import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IconoWhatsapp } from '../../compartido/icono-whatsapp';
import { enlaceWhatsapp } from '../../configuracion/sitio';

/**
 * Botón flotante de WhatsApp, en todas las páginas: es el canal por el que más rápido se cierra una venta,
 * así que no debe depender de que el visitante llegue al final de la página para encontrarlo.
 */
@Component({
  selector: 'app-boton-whatsapp',
  imports: [IconoWhatsapp],
  template: `
    <a class="whatsapp" [href]="enlace" target="_blank" rel="noopener" aria-label="Escribir por WhatsApp">
      <app-icono-whatsapp />
    </a>
  `,
  styles: `
    .whatsapp {
      position: fixed;
      right: 1.25rem;
      bottom: 1.25rem;
      z-index: 30;
      display: grid;
      place-items: center;
      width: 3.5rem;
      height: 3.5rem;
      border-radius: 50%;
      background: #25d366;
      color: #fff;
      font-size: 1.9rem;
      text-decoration: none;
      box-shadow: 0 6px 20px rgb(0 0 0 / 0.4), 0 0 0 1px rgb(255 255 255 / 0.12);
      transition: transform var(--transicion), box-shadow var(--transicion);

      &:hover {
        transform: scale(1.08);
        box-shadow: 0 8px 26px rgb(37 211 102 / 0.45), 0 0 0 1px rgb(255 255 255 / 0.2);
      }

      &:focus-visible {
        outline: 3px solid #fff;
        outline-offset: 3px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .whatsapp:hover {
        transform: none;
      }
    }

    @media (max-width: 600px) {
      .whatsapp {
        right: 1rem;
        bottom: 1rem;
        width: 3.25rem;
        height: 3.25rem;
        font-size: 1.75rem;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BotonWhatsapp {
  protected readonly enlace = enlaceWhatsapp();
}
