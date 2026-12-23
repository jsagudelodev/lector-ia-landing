import { TestBed } from '@angular/core/testing';
import { SITIO } from '../../configuracion/sitio';
import { LeeTuFactura } from './lee-tu-factura';

async function crear() {
  await TestBed.configureTestingModule({ imports: [LeeTuFactura] }).compileComponents();
  const fixture = TestBed.createComponent(LeeTuFactura);
  await fixture.whenStable();
  return {
    fixture,
    pagina: fixture.nativeElement as HTMLElement,
  };
}

describe('LeeTuFactura', () => {
  it('muestra el reel interactivo y el botón de crear cuenta sin zona de subida', async () => {
    const { pagina } = await crear();

    expect(pagina.querySelector('h1')?.textContent).toContain('leemos');
    expect(pagina.querySelector('#factura')).toBeNull();
    expect(pagina.textContent).toContain('Crear mi cuenta gratis');
    expect(pagina.textContent).toContain('Factura electrónica');
    expect(pagina.textContent).toContain('Declaración DIAN');
    expect(pagina.textContent).toContain('Extracto bancario');
  });

  it('lleva al registro desde todos los botones de crear cuenta', async () => {
    const { pagina } = await crear();
    const enlaces = Array.from(pagina.querySelectorAll('a')).filter((a) => a.textContent?.includes('Crear mi cuenta gratis'));
    expect(enlaces.length).toBeGreaterThan(0);
    for (const enlace of enlaces) {
      expect(enlace.getAttribute('href')).toBe(SITIO.urlRegistro);
    }
  });

  it('permite explorar el resultado completo del ejemplo del reel', async () => {
    const { fixture, pagina } = await crear();
    const btn = Array.from(pagina.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Explorar resultado completo'),
    )!;
    btn.click();
    await fixture.whenStable();

    expect(pagina.textContent).toContain('FE-1043');
    expect(pagina.textContent).toContain('Soluciones Andinas S.A.S.');
  });
});
