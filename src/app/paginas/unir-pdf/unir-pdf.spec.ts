import { TestBed } from '@angular/core/testing';
import { CuentaDemoService } from '../../compartido/cuenta-demo.service';
import { UnirPdf } from './unir-pdf';

async function crear() {
  await TestBed.configureTestingModule({ imports: [UnirPdf] }).compileComponents();
  const fixture = TestBed.createComponent(UnirPdf);
  await fixture.whenStable();
  return {
    fixture,
    pagina: fixture.nativeElement as HTMLElement,
    demo: TestBed.inject(CuentaDemoService),
  };
}

function seleccionar(fixture: { whenStable(): Promise<unknown> }, pagina: HTMLElement, archivos: File[]) {
  const input = pagina.querySelector<HTMLInputElement>('#pdfs-unir')!;
  Object.defineProperty(input, 'files', { value: archivos, configurable: true });
  input.dispatchEvent(new Event('change'));
  return fixture.whenStable();
}

describe('UnirPdf', () => {
  it('muestra la zona de carga y las garantías de ejecución local', async () => {
    const { pagina } = await crear();
    expect(pagina.querySelector('h1')?.textContent).toContain('PDFs en uno');
    expect(pagina.textContent).toContain('100 % en tu navegador');
    expect(pagina.textContent).toContain('Pedir cuenta demo gratis');
  });

  it('filtra archivos no PDF, permite reordenar y exige al menos 2 PDFs', async () => {
    const { fixture, pagina } = await crear();
    const f1 = new File(['a'], 'primero.pdf', { type: 'application/pdf' });
    const f2 = new File(['b'], 'segundo.pdf', { type: 'application/pdf' });
    const img = new File(['c'], 'foto.png', { type: 'image/png' });

    await seleccionar(fixture, pagina, [f1, img]);
    expect(pagina.textContent).toContain('Dejamos fuera 1 archivo');
    expect(pagina.textContent).toContain('Agrega al menos 2 PDFs');

    await seleccionar(fixture, pagina, [f2]);
    const botonUnir = pagina.querySelector<HTMLButtonElement>('.lista__unir')!;
    expect(botonUnir.disabled).toBe(false);
    expect(botonUnir.textContent).toContain('Unir 2 PDFs y descargar');

    const nombresAntes = Array.from(pagina.querySelectorAll('.lista__nombre')).map((el) => el.textContent?.trim());
    expect(nombresAntes).toEqual(['primero.pdf', 'segundo.pdf']);

    const bajarPrimero = pagina.querySelectorAll<HTMLButtonElement>('.lista__mover')[1];
    bajarPrimero.click();
    await fixture.whenStable();

    const nombresDespues = Array.from(pagina.querySelectorAll('.lista__nombre')).map((el) => el.textContent?.trim());
    expect(nombresDespues).toEqual(['segundo.pdf', 'primero.pdf']);
  });

  it('abre el modal de cuenta demo desde el puente inferior', async () => {
    const { pagina, demo } = await crear();
    const btn = Array.from(pagina.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Pedir cuenta demo gratis'),
    )!;
    btn.click();
    expect(demo.abierto()).toBe(true);
  });
});
