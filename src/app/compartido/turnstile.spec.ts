import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TURNSTILE_SCRIPT, cargarTurnstile } from './turnstile';

/** El script de Cloudflare se pide una sola vez aunque haya varios captchas, y un fallo de red permite reintentar. */
describe('cargarTurnstile', () => {
  beforeEach(() => {
    vi.resetModules();
    document.head.querySelectorAll('script').forEach((s) => s.remove());
    delete (globalThis as { turnstile?: unknown }).turnstile;
  });
  afterEach(() => {
    delete (globalThis as { turnstile?: unknown }).turnstile;
  });

  it('agrega un solo script aunque se pida dos veces', async () => {
    const { cargarTurnstile: cargar } = await import('./turnstile');
    const primera = cargar();
    const segunda = cargar();

    expect(primera).toBe(segunda);
    const scripts = document.head.querySelectorAll(`script[src="${TURNSTILE_SCRIPT}"]`);
    expect(scripts).toHaveLength(1);

    (window as unknown as { turnstile: object }).turnstile = { render: vi.fn() };
    (scripts[0] as HTMLScriptElement).onload?.(new Event('load'));
    await expect(primera).resolves.toBeDefined();
  });

  it('si el script falla, rechaza y deja reintentar', async () => {
    const { cargarTurnstile: cargar } = await import('./turnstile');
    const intento = cargar();
    (document.head.querySelector('script') as HTMLScriptElement).onerror?.(new Event('error'));
    await expect(intento).rejects.toThrow();

    const reintento = cargar();
    expect(reintento).not.toBe(intento);
    expect(document.head.querySelectorAll('script')).toHaveLength(1);
    (document.head.querySelector('script') as HTMLScriptElement).onerror?.(new Event('error'));
    await expect(reintento).rejects.toThrow();
  });

  it('exporta la dirección oficial del script', () => {
    expect(TURNSTILE_SCRIPT).toMatch(/^https:\/\/challenges\.cloudflare\.com\/turnstile\/v0\/api\.js/);
    expect(typeof cargarTurnstile).toBe('function');
  });
});
