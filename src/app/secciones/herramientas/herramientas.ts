import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Revelar } from '../../compartido/revelar';
import { MENSAJE_CUENTA_FREE, enlaceWhatsapp } from '../../configuracion/sitio';

interface IHerramienta {
  readonly ruta: string;
  readonly titulo: string;
  readonly texto: string;
  readonly accion: string;
}

/**
 * «Pruébalo ahora»: las herramientas gratis, a la vista en el inicio. Funcionan sin cuenta, y es la
 * forma más rápida de que alguien vea el producto trabajando antes de escribirnos. Cada una también tiene su
 * página propia (es lo que la hace aparecer en las búsquedas), de ahí que sean enlaces y no un formulario aquí.
 */
@Component({
  selector: 'app-herramientas',
  imports: [Revelar],
  templateUrl: './herramientas.html',
  styleUrl: './herramientas.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Herramientas {
  protected readonly enlaceCuentaFree = enlaceWhatsapp(MENSAJE_CUENTA_FREE);

  protected readonly herramientas: readonly IHerramienta[] = [
    {
      ruta: '/lee-tu-factura-gratis',
      titulo: 'Lee tu factura con IA',
      texto: 'Sube un PDF o una foto y mira cada dato con la página de donde salió. Es el producto, con tu propio documento.',
      accion: 'Leer mi factura',
    },
    {
      ruta: '/xml-dian-a-excel',
      titulo: 'XML de la DIAN a Excel',
      texto: 'Sube hasta 50 facturas electrónicas y descarga un Excel con una hoja de facturas y otra de productos.',
      accion: 'Convertir mis XML',
    },
    {
      ruta: '/revisar-factura-electronica',
      titulo: 'Revisa tu factura',
      texto: 'Mira si cuadra: los totales, los ítems, el dígito de verificación de los NIT y las fechas.',
      accion: 'Revisar mi factura',
    },
    {
      ruta: '/digito-de-verificacion-nit',
      titulo: 'Dígito de verificación del NIT',
      texto: 'Escribe el NIT y calculamos el dígito con el módulo 11 de la DIAN, en tu navegador: el número no sale de tu computador.',
      accion: 'Calcular el dígito',
    },
    {
      ruta: '/unir-pdf-gratis',
      titulo: 'Unir PDFs gratis',
      texto: 'Combina facturas, órdenes y soportes en un solo PDF en tu navegador, sin subir archivos ni registrarte.',
      accion: 'Unir mis PDFs',
    },
  ];
}
