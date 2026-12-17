import { TestBed } from '@angular/core/testing';
import { LeeTuFactura } from './lee-tu-factura';

const RESPUESTA = {
  filename: 'factura.pdf',
  provider: 'gemini',
  pages: 1,
  text_layer: true,
  warnings: [],
  review: { recommended: false, reasons: [] },
  data: { numero_factura: 'FE-1', total: 119000, emisor: { nombre: 'ACME SAS', nit: '900123456-7' }, items: [{ descripcion: 'Silla', valor_total: 119000 }] },
  evidence: {
    numero_factura: { page: 1, text: 'FE-1', verified: true },
    total: { page: 1, text: '119.000', verified: true },
    'emisor.nombre': { page: 1, text: 'ACME SAS', verified: false },
  },
};

async function crear() {
  await TestBed.configureTestingModule({ imports: [LeeTuFactura] }).compileComponents();
  const fixture = TestBed.createComponent(LeeTuFactura);
  await fixture.whenStable();
  return { fixture, pagina: fixture.nativeElement as HTMLElement };
}

async function subir(fixture: { whenStable(): Promise<unknown> }, pagina: HTMLElement, archivo: File): Promise<void> {
  const entrada = pagina.querySelector<HTMLInputElement>('#factura')!;
  Object.defineProperty(entrada, 'files', { value: [archivo], configurable: true });
  entrada.dispatchEvent(new Event('change'));
  await fixture.whenStable();
}

describe('LeeTuFactura', () => {
  afterEach(() => vi.restoreAllMocks());

  it('presenta la herramienta y avisa que el documento va a un modelo de IA', async () => {
    const { pagina } = await crear();

    expect(pagina.querySelector('h1')?.textContent).toContain('leemos');
    expect(pagina.textContent).toContain('se envía a un modelo de IA');
  });

  it('rechaza lo que no es una factura sin llamar al servicio', async () => {
    const llamada = vi.spyOn(globalThis, 'fetch');
    const { fixture, pagina } = await crear();

    await subir(fixture, pagina, new File(['x'], 'musica.mp3'));

    expect(pagina.textContent).toContain('Sube una factura en PDF o una foto');
    expect(llamada).not.toHaveBeenCalled();
  });

  it('muestra cada dato con su evidencia, agrupados', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(RESPUESTA), { status: 200 }));
    const { fixture, pagina } = await crear();

    await subir(fixture, pagina, new File(['%PDF'], 'factura.pdf', { type: 'application/pdf' }));

    const texto = pagina.textContent ?? '';
    expect(texto).toContain('FE-1');
    expect(texto).toContain('Encontrado en la página 1');
    expect(texto).toContain('Emisor');
    expect(texto).toContain('Ítem 1');
    expect(texto).toContain('Totales');
    expect(texto).toContain('Revísalo: no lo encontramos en el documento');
  });

  it('cuenta como comprobados solo los datos que la evidencia encontró, no los que no tienen evidencia', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(RESPUESTA), { status: 200 }));
    const { fixture, pagina } = await crear();

    await subir(fixture, pagina, new File(['%PDF'], 'factura.pdf', { type: 'application/pdf' }));

    // 6 datos leídos; la evidencia encontró 2 (el emisor viene marcado como no encontrado).
    expect(pagina.querySelector('.resumen')?.textContent).toContain('2 de 6 comprobados');
  });

  it('al agotarse el cupo no es un error técnico: lleva a escribirnos por WhatsApp', async () => {
    const detalle = 'La prueba gratis de hoy ya se agotó.';
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ detail: detalle }), { status: 503 }));
    const { fixture, pagina } = await crear();

    await subir(fixture, pagina, new File(['%PDF'], 'factura.pdf', { type: 'application/pdf' }));

    expect(pagina.querySelector('.limite')?.textContent).toContain(detalle);
    expect(pagina.querySelector<HTMLAnchorElement>('.limite a')?.href).toContain('wa.me/');
  });
});
