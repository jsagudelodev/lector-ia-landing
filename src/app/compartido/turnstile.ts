import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  afterNextRender,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';

/** Lo poco que usamos del objeto que publica el script de Cloudflare Turnstile. */
interface TurnstileApi {
  render(
    contenedor: HTMLElement,
    opciones: {
      sitekey: string;
      callback: (token: string) => void;
      'expired-callback': () => void;
      'error-callback': () => void;
      language: string;
    },
  ): string;
  reset(id: string): void;
  remove(id: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export const TURNSTILE_SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let cargando: Promise<TurnstileApi> | null = null;

/** Carga el script de Cloudflare una sola vez, aunque haya varios formularios con captcha en la página. */
export function cargarTurnstile(): Promise<TurnstileApi> {
  cargando ??= new Promise<TurnstileApi>((resolver, rechazar) => {
    if (window.turnstile) {
      resolver(window.turnstile);
      return;
    }
    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT;
    script.async = true;
    script.defer = true;
    script.onload = () => (window.turnstile ? resolver(window.turnstile) : rechazar(new Error('Turnstile no inició')));
    script.onerror = () => {
      cargando = null; // permite reintentar si fue un corte de red
      script.remove();
      rechazar(new Error('Turnstile no cargó'));
    };
    document.head.appendChild(script);
  });
  return cargando;
}

/**
 * Captcha de Cloudflare Turnstile. Emite el token cuando el visitante lo resuelve y `''` cuando caduca o falla.
 * El token sirve una sola vez: tras enviarlo, quien lo use debe llamar a `reiniciar()`.
 *
 * Sin `claveSitio` no pinta nada, así que en desarrollo (sin clave) el formulario funciona como siempre.
 */
@Component({
  selector: 'app-turnstile',
  template: '<div #contenedor class="turnstile" aria-live="polite"></div>',
  styles: ':host { display: block; min-height: 65px; } .turnstile { display: flex; justify-content: center; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Turnstile implements OnDestroy {
  readonly claveSitio = input.required<string>();
  readonly token = output<string>();
  /** Se emite si el script no pudo cargarse (bloqueador de anuncios, sin red): el formulario avisa en vez de callar. */
  readonly noCargo = output<void>();

  private readonly contenedor = viewChild.required<ElementRef<HTMLElement>>('contenedor');
  private readonly plataforma = inject(PLATFORM_ID);
  private api: TurnstileApi | null = null;
  private idWidget: string | null = null;

  constructor() {
    // En el servidor (SSR) no hay `window`: el captcha solo existe en el navegador.
    afterNextRender(() => {
      const clave = this.claveSitio();
      if (!clave) {
        return;
      }
      cargarTurnstile().then(
        (api) => {
          this.api = api;
          this.idWidget = api.render(this.contenedor().nativeElement, {
            sitekey: clave,
            language: 'es',
            callback: (valor) => this.token.emit(valor),
            'expired-callback': () => this.token.emit(''),
            'error-callback': () => this.token.emit(''),
          });
        },
        () => this.noCargo.emit(),
      );
    });
  }

  /** Pide un captcha nuevo: el anterior ya se gastó al enviarlo. */
  reiniciar(): void {
    this.token.emit('');
    if (this.api && this.idWidget !== null) {
      this.api.reset(this.idWidget);
    }
  }

  ngOnDestroy(): void {
    if (this.api && this.idWidget !== null) {
      this.api.remove(this.idWidget);
    }
  }
}
