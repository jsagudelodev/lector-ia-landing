import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CuentaDemoService } from '../../compartido/cuenta-demo.service';
import { SITIO } from '../../configuracion/sitio';

@Component({
  selector: 'app-encabezado',
  templateUrl: './encabezado.html',
  styleUrl: './encabezado.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Encabezado {
  protected readonly sitio = SITIO;
  protected readonly demo = inject(CuentaDemoService);
  protected readonly menuAbierto = signal(false);

  protected readonly enlaces = [
    // `/#…` y no `#…`: así llevan a la sección del inicio también desde la página de una herramienta.
    { texto: 'Producto', href: '/#producto' },
    { texto: 'Cómo funciona', href: '/#como-funciona' },
    { texto: 'Plantillas', href: '/#plantillas' },
    { texto: 'Herramientas gratis', href: '/#herramientas' },
    { texto: 'Planes', href: '/#planes' },
  ] as const;

  protected alternarMenu(): void {
    this.menuAbierto.update((abierto) => !abierto);
  }

  protected cerrarMenu(): void {
    this.menuAbierto.set(false);
  }
}
