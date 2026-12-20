import { Routes } from '@angular/router';
import { DigitoNit } from './paginas/digito-nit/digito-nit';
import { Inicio } from './paginas/inicio/inicio';
import { LeeTuFactura } from './paginas/lee-tu-factura/lee-tu-factura';
import { PrivacidadPagina } from './paginas/privacidad/privacidad';
import { RevisarFactura } from './paginas/revisar-factura/revisar-factura';
import { TerminosPagina } from './paginas/terminos/terminos';
import { UnirPdf } from './paginas/unir-pdf/unir-pdf';
import { XmlDianExcel } from './paginas/xml-dian-excel/xml-dian-excel';

/**
 * Cada herramienta gratis tiene su propia dirección: es lo que la hace aparecer cuando alguien busca
 * «XML DIAN a Excel». Todas se prerenderizan (ver app.routes.server.ts).
 */
export const routes: Routes = [
  { path: '', component: Inicio },
  { path: 'lee-tu-factura-gratis', component: LeeTuFactura },
  { path: 'xml-dian-a-excel', component: XmlDianExcel },
  { path: 'revisar-factura-electronica', component: RevisarFactura },
  { path: 'digito-de-verificacion-nit', component: DigitoNit },
  { path: 'unir-pdf-gratis', component: UnirPdf },
  { path: 'terminos', component: TerminosPagina },
  { path: 'privacidad', component: PrivacidadPagina },
  { path: '**', redirectTo: '' },
];
