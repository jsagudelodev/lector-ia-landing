import { TestBed } from '@angular/core/testing';
import { SITIO } from '../../configuracion/sitio';
import { ESCENAS_REEL, LeeTuFactura } from './lee-tu-factura';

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

/** Las rutas de cada dato de `data` (`a`, `a.b`, `a[0].b`): las mismas con que la página busca su evidencia. */
function rutas(valor: unknown, ruta = ''): string[] {
  if (valor === null || valor === undefined || valor === '') return [];
  if (Array.isArray(valor)) return valor.flatMap((v, i) => rutas(v, `${ruta}[${i}]`));
  if (typeof valor === 'object') {
    return Object.entries(valor as Record<string, unknown>).flatMap(([k, v]) => rutas(v, ruta ? `${ruta}.${k}` : k));
  }
  return [ruta];
}

describe('ejemplos del reel', () => {
  for (const escena of ESCENAS_REEL) {
    it(`${escena.etiqueta}: cada evidencia apunta a un dato que existe (si no, sale «0 de N comprobados»)`, () => {
      const datos = rutas(escena.resultado.data);
      const claves = Object.keys(escena.resultado.evidence ?? {});

      expect(claves.length).toBeGreaterThan(0);
      for (const clave of claves) {
        expect(datos, `la evidencia «${clave}» no es una ruta de data`).toContain(clave);
      }
    });
  }
});
