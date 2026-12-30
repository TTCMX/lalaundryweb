// Las tarifas de /agendar: de dónde salen y cómo se calcula el estimado.
import { t, resumen } from './_t.mjs';
import { tarifasDelCodigo, tarifasDeTablas, totalTenisCon, estimar, faltaPoco, textoEnvioGratis } from '../server/tarifas.js';

// Las filas como quedan cuando la caja se ponga al día con los precios 2027.
const SKUS = [
  { sku: 'Tenis Normal', precio: 200, activo: true },
  ...['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((z, i) => ({ sku: `Transporte Zona ${z}`, precio: [150, 150, 150, 150, 150, 250, 250][i], activo: true })),
];

const tt = tarifasDeTablas({ skus: SKUS });
t('con la caja al día no hay avisos', tt.fuente === 'tablas' && tt.avisos.length === 0, tt.avisos.join(' | '));
t('1 par $200', totalTenisCon(tt, 1) === 200);
t('3 pares $600: ya no hay promoción por volumen', totalTenisCon(tt, 3) === 600);
t('6 pares $1,200', totalTenisCon(tt, 6) === 1200);
t('0 pares $0', totalTenisCon(tt, 0) === 0);
t('medio par $0', totalTenisCon(tt, 2.5) === 0);
t('el envío cuesta $150 en A a E y $250 en F y G', tt.transporte.A === 150 && tt.transporte.E === 150 && tt.transporte.F === 250 && tt.transporte.G === 250);
t('los mínimos salen de la configuración por zona',
  ['A', 'B', 'C', 'D', 'E'].every((z) => tt.minimos[z] === 450) && tt.minimos.F === 900 && tt.minimos.G === 900);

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
t('zona sin SKU de transporte se avisa', sinTransporte.transporte.G === 250 && sinTransporte.avisos.some((a) => /2 de 7/.test(a)));
const envioViejo = tarifasDeTablas({ skus: SKUS.map((x) => (x.sku === 'Transporte Zona C' ? { ...x, precio: 100 } : x)) });
t('si la caja cobra otro envío, se enseña el del sitio', envioViejo.transporte.C === 150 && tarifasDelCodigo().transporte.C === 150);
t('y se avisa en qué zona', envioViejo.avisos.some((a) => /C \$100/.test(a) && /\/admin/.test(a)));
t('nombres con otra mayúscula o acento', tarifasDeTablas({ skus: [{ sku: 'TRANSPORTE ZONA a', precio: 99 }] }).avisos.some((a) => /A \$99/.test(a)));
t('sin nada en la base, todo del código', tarifasDeTablas({}).fuente === 'codigo');

// Estimado
const e1 = estimar(tt, { pares: 1, zona: 'A' });
t('1 par en A: $200 + $150 de envío', e1.subtotal === 200 && e1.envio === 150 && e1.total === 350 && !e1.gratis && e1.faltan === 250);
t('…y $250 no es "poco"', !faltaPoco(e1));
const e2 = estimar(tt, { pares: 2, zona: 'a' });
t('2 pares en A: $400 + $150 (mínimo $450)', e2.envio === 150 && e2.total === 550 && e2.faltan === 50);
t('…y le falta poco para envío gratis', faltaPoco(e2));
const e3 = estimar(tt, { pares: 3, zona: 'E' });
t('3 pares en E: $600, envío gratis', e3.gratis && e3.envio === 0 && e3.total === 600);
const e3f = estimar(tt, { pares: 3, zona: 'F' });
t('3 pares en F: $600 + $250 (mínimo $900)', e3f.total === 850 && e3f.faltan === 300);
t('…y $300 no es "poco"', !faltaPoco(e3f));
const e0 = estimar(tt, { pares: 0, zona: 'A' });
t('sin pares no se dice "te faltan"', !faltaPoco(e0));
t('sin zona no hay envío que calcular', estimar(tt, { pares: 2 }).envio === null);

t('el texto de envío gratis sale de la configuración',
  textoEnvioGratis() === 'desde $450 en zonas A, B, C, D y E, y desde $900 en zonas F y G', textoEnvioGratis());

resumen('tarifas');
