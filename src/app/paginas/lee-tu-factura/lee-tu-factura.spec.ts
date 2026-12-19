import { TestBed } from '@angular/core/testing';
import { CuentaDemoService } from '../../compartido/cuenta-demo.service';
import { LeeTuFactura } from './lee-tu-factura';

async function crear() {
  await TestBed.configureTestingModule({ imports: [LeeTuFactura] }).compileComponents();
  const fixture = TestBed.createComponent(LeeTuFactura);
  await fixture.whenStable();
  return {
    fixture,
    pagina: fixture.nativeElement as HTMLElement,
    demo: TestBed.inject(CuentaDemoService),
  };
}

describe('LeeTuFactura', () => {
  it('muestra el reel interactivo y el botón de pedir cuenta demo sin zona de subida', async () => {
    const { pagina } = await crear();

    expect(pagina.querySelector('h1')?.textContent).toContain('leemos');
    expect(pagina.querySelector('#factura')).toBeNull();
    expect(pagina.textContent).toContain('Pedir cuenta demo');
    expect(pagina.textContent).toContain('Factura electrónica');
    expect(pagina.textContent).toContain('Declaración DIAN');
    expect(pagina.textContent).toContain('Extracto bancario');
  });

  it('abre el modal de cuenta demo al pulsar Pedir cuenta demo', async () => {
    const { pagina, demo } = await crear();
    const btn = Array.from(pagina.querySelectorAll('button')).find((b) => b.textContent?.includes('Pedir cuenta demo'))!;
    btn.click();
    expect(demo.abierto()).toBe(true);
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
