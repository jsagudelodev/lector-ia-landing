import { ChangeDetectionStrategy, Component, HostListener, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MENSAJE_CUENTA_FREE, SITIO, enlaceWhatsapp } from '../../configuracion/sitio';
import { CuentaDemoService } from '../cuenta-demo.service';
import { Turnstile } from '../turnstile';

@Component({
  selector: 'app-cuenta-demo-modal',
  imports: [FormsModule, Turnstile],
  templateUrl: './cuenta-demo-modal.html',
  styleUrl: './cuenta-demo-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CuentaDemoModal {
  protected readonly modal = inject(CuentaDemoService);
  protected readonly whatsappFallback = enlaceWhatsapp(MENSAJE_CUENTA_FREE);
  protected readonly urlPanel = SITIO.urlPanel;
  protected readonly claveCaptcha = SITIO.turnstileClaveSitio;
  private readonly captcha = viewChild(Turnstile);
  private tokenCaptcha = '';

  protected email = '';
  protected empresa = '';
  protected readonly enviando = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly exito = signal<string | null>(null);

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.modal.abierto()) {
      this.cerrar();
    }
  }

  protected cerrar(): void {
    this.modal.cerrar();
    this.error.set(null);
  }

  protected reiniciar(): void {
    this.email = '';
    this.empresa = '';
    this.error.set(null);
    this.exito.set(null);
  }

  protected async enviar(): Promise<void> {
    const correo = this.email.trim();
    if (!correo || !correo.includes('@')) {
      this.error.set('Escribe un correo electrónico válido.');
      return;
    }

    if (this.claveCaptcha && !this.tokenCaptcha) {
      this.error.set('Confirma que no eres un robot para continuar.');
      return;
    }

    this.enviando.set(true);
    this.error.set(null);
    try {
      const apiBase = this.apiBaseUrl();
      const resp = await fetch(`${apiBase}/api/v1/auth/demo-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: correo, client_name: this.empresa.trim(), turnstile_token: this.tokenCaptcha }),
      });
      const body = (await resp.json().catch(() => ({}))) as { detail?: string };
      if (!resp.ok) {
        this.error.set(body.detail || 'No pudimos crear la cuenta demo en este momento.');
        return;
      }
      this.exito.set(
        body.detail ||
          '¡Listo! Te enviamos un correo con el enlace para activar tu cuenta demo. Revisa tu bandeja de entrada y spam.',
      );
    } catch {
      this.error.set('No se pudo conectar con el servidor. Puedes escribirnos por WhatsApp y te la abrimos al instante.');
    } finally {
      this.enviando.set(false);
      // El token es de un solo uso: sirva o no la solicitud, el siguiente intento necesita uno nuevo.
      this.captcha()?.reiniciar();
    }
  }

  protected guardarToken(token: string): void {
    this.tokenCaptcha = token;
  }

  protected captchaNoCargo(): void {
    this.error.set('No se pudo cargar la verificación. Desactiva el bloqueador de anuncios o escríbenos por WhatsApp.');
  }

  private apiBaseUrl(): string {
    if (typeof window === 'undefined') {
      return SITIO.urlApi;
    }
    const host = window.location.hostname;
    return host === 'localhost' || host === '127.0.0.1' ? SITIO.urlApiLocal : SITIO.urlApi;
  }
}
