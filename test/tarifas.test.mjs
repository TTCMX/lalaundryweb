// Las tarifas de /agendar: de dónde salen y cómo se calcula el estimado.
import { t, resumen } from './_t.mjs';
import { tarifasDelCodigo, tarifasDeTablas, totalTenisCon, estimar, faltaPoco, textoEnvioGratis } from '../server/tarifas.js';

// Las filas como quedan cuando la caja se ponga al día con los precios 2027.
const SKUS = [
  { sku: 'Tenis Normal', precio: 200, activo: true },
  ...['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((z, i) => ({ sku: `Transporte Zona ${z}`, precio: [100, 100, 100, 180, 180, 250, 250][i], activo: true })),
];

const tt = tarifasDeTablas({ skus: SKUS });
t('con la caja al día no hay avisos', tt.fuente === 'tablas' && tt.avisos.length === 0, tt.avisos.join(' | '));
t('1 par $200', totalTenisCon(tt, 1) === 200);
t('3 pares $600: ya no hay promoción por volumen', totalTenisCon(tt, 3) === 600);
t('6 pares $1,200', totalTenisCon(tt, 6) === 1200);
t('0 pares $0', totalTenisCon(tt, 0) === 0);
t('medio par $0', totalTenisCon(tt, 2.5) === 0);
t('el envío sale del SKU de cada zona', tt.transporte.C === 100 && tt.transporte.E === 180 && tt.transporte.G === 250);
t('los mínimos salen de la configuración por zona',
  tt.minimos.A === 300 && tt.minimos.B === 300 && tt.minimos.C === 600 && tt.minimos.D === 600 && tt.minimos.E === 600 && tt.minimos.F === 900 && tt.minimos.G === 900);

// Mientras la caja siga cobrando el precio de 2026, se enseña el del sitio
// y se avisa en los logs.
const viejo = tarifasDeTablas({ skus: SKUS.map((x) => (x.sku === 'Tenis Normal' ? { ...x, precio: 150 } : x)) });
t('si la caja cobra otro precio, se enseña el del sitio', totalTenisCon(viejo, 2) === 400);
t('y se avisa que hay que actualizar el SKU', viejo.avisos.some((a) => /\$150/.test(a) && /\/admin/.test(a)));
const sinTenis = tarifasDeTablas({ skus: SKUS.slice(1) });
t('sin SKU de tenis, también el del sitio', totalTenisCon(sinTenis, 1) === 200 && sinTenis.avisos.some((a) => /Tenis Normal/.test(a)));
const apagado = tarifasDeTablas({ skus: SKUS.map((x) => (x.sku === 'Tenis Normal' ? { ...x, activo: false } : x)) });
t('un SKU apagado no cuenta', apagado.avisos.some((a) => /Tenis Normal/.test(a)));
const sinTransporte = tarifasDeTablas({ skus: SKUS.slice(0, 3) });
t('zona sin SKU de transporte usa el código', sinTransporte.transporte.G === tarifasDelCodigo().transporte.G && sinTransporte.transporte.A === 100);
t('nombres con otra mayúscula o acento', tarifasDeTablas({ skus: [{ sku: 'TRANSPORTE ZONA a', precio: 99 }] }).transporte.A === 99);
t('sin nada en la base, todo del código', tarifasDeTablas({}).fuente === 'codigo');

// Estimado
const e1 = estimar(tt, { pares: 1, zona: 'A' });
t('1 par en A: $200 + $100 de envío', e1.subtotal === 200 && e1.envio === 100 && e1.total === 300 && !e1.gratis && e1.faltan === 100);
t('…y le falta poco para envío gratis', faltaPoco(e1));
const e2 = estimar(tt, { pares: 2, zona: 'a' });
t('2 pares en A: $400, envío gratis (mínimo $300)', e2.gratis && e2.envio === 0 && e2.total === 400);
const e3f = estimar(tt, { pares: 3, zona: 'F' });
t('3 pares en F: $600 + $250 (mínimo $900)', e3f.total === 850 && e3f.faltan === 300);
t('…y $300 no es "poco"', !faltaPoco(e3f));
const e0 = estimar(tt, { pares: 0, zona: 'A' });
t('sin pares no se dice "te faltan"', !faltaPoco(e0));
t('sin zona no hay envío que calcular', estimar(tt, { pares: 2 }).envio === null);

t('el texto de envío gratis sale de la configuración',
  textoEnvioGratis() === 'desde $300 en zonas A y B, desde $600 en zonas C, D y E, y desde $900 en zonas F y G', textoEnvioGratis());

resumen('tarifas');
