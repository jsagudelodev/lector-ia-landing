import { Injectable, signal } from '@angular/core';

/** Controla el modal para pedir una cuenta demo gratis por correo. */
@Injectable({ providedIn: 'root' })
export class CuentaDemoService {
  readonly abierto = signal(false);

  abrir(): void {
    this.abierto.set(true);
  }

  cerrar(): void {
    this.abierto.set(false);
  }
}
