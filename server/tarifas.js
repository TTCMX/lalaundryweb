// Las tarifas que se le enseñan al cliente en /agendar: escala de tenis,
// costo de envío por zona y desde cuánto el envío es gratis.
//
// DE DÓNDE SALE CADA NÚMERO (y por qué):
//
//   · Tenis: la escala por pares de precios-publicos.js. El precio de un par
//     se compara contra el SKU "Tenis Normal" de la base de operaciones; si
//     la caja cobra otra cosa, la página enseña el precio del sitio y lo
//     anota fuerte en los logs.
//
//   · Costo de envío: de COSTO_TRANSPORTE_POR_ZONA en agenda.js, igual que
//     /cobertura y Burbu. Hasta el 31-dic-2026 salía del SKU "Transporte Zona
//     X" de la caja, así que /agendar podía decir un costo y /cobertura otro.
//     Ahora el SKU solo sirve para avisar en los logs si la caja difiere.
//
//   · Envío gratis desde: de MINIMO_POR_ZONA en agenda.js, la configuración
//     por zona que también usa Burbu. No hay SKU para esto.
//
// Si la base de operaciones no responde, todo sale del código: la página
// nunca se queda sin precios.

import { TENIS_ESCALONES, TENIS_DESDE_6, pesos } from './precios-publicos.js';
import { MINIMO_POR_ZONA, COSTO_TRANSPORTE_POR_ZONA } from './agenda.js';

export const ZONAS = Object.keys(MINIMO_POR_ZONA);

// Las tarifas como están en el código. Es el respaldo, y lo que se dibuja
// mientras llega la respuesta de /api/tarifas.
export const tarifasDelCodigo = () => ({
  tenis: { escalones: TENIS_ESCALONES.map((e) => ({ pares: e.pares, total: e.total })), desde6: TENIS_DESDE_6 },
  transporte: { ...COSTO_TRANSPORTE_POR_ZONA },
  minimos: { ...MINIMO_POR_ZONA },
  fuente: 'codigo',
});

const limpio = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();

// Arma las tarifas con las filas de `skus`. Pura: no lee la red, para poder
// probarla. Devuelve también `avisos` con lo que no cuadró. (Hasta 2026
// también leía la tabla `descuentos`; la escala ahora sale solo del código.)
export function tarifasDeTablas({ skus = [] } = {}) {
  const base = tarifasDelCodigo();
  const avisos = [];
  const activo = (x) => x && x.activo !== false;

  // ── Tenis ──
  // El precio que se enseña es siempre el del sitio. La tabla solo sirve
  // para avisar cuando la caja cobra otra cosa.
  const tenisNormal = skus.find((s) => activo(s) && limpio(s.sku) === 'tenis normal');
  const precio = Number(tenisNormal?.precio);
  let tenisDeTabla = false;
  if (!Number.isFinite(precio) || precio <= 0) {
    avisos.push('No está el SKU "Tenis Normal" activo. Se enseña el precio del sitio.');
  } else if (precio !== TENIS_ESCALONES[0].total) {
    avisos.push(`La caja cobra los tenis a ${pesos(precio)} el par ("Tenis Normal") y el sitio anuncia ${pesos(TENIS_ESCALONES[0].total)}. Se enseña el del sitio: hay que actualizar el SKU en /admin.`);
  } else {
    tenisDeTabla = true;
  }
  const tenis = base.tenis;

  // ── Transporte por zona ──
  // Igual que los tenis: se enseña el costo del sitio y la tabla solo avisa.
  const difieren = [];
  let transporteDeTabla = 0;
  for (const s of skus) {
    if (!activo(s)) continue;
    const m = limpio(s.sku).match(/^transporte\s+zona\s+([a-g])$/);
    const costo = Number(s.precio);
    if (m && Number.isFinite(costo) && costo >= 0) {
      const zona = m[1].toUpperCase();
      transporteDeTabla += 1;
      if (costo !== base.transporte[zona]) difieren.push(`${zona} ${pesos(costo)} (sitio ${pesos(base.transporte[zona])})`);
    }
  }
  if (difieren.length) {
    avisos.push(`La caja cobra otro envío en: ${difieren.join(', ')}. Se enseña el del sitio: hay que actualizar los SKUs "Transporte Zona X" en /admin.`);
  }
  if (transporteDeTabla < ZONAS.length) {
    avisos.push(`Solo ${transporteDeTabla} de ${ZONAS.length} zonas tienen SKU "Transporte Zona X"; faltan en la caja.`);
  }

  return {
    tenis,
    transporte: base.transporte,
    minimos: { ...MINIMO_POR_ZONA },
    fuente: tenisDeTabla || transporteDeTabla ? 'tablas' : 'codigo',
    avisos,
  };
}

// ── Cálculos que se enseñan ──────────────────────────────────────────────

// Lo que cuestan `n` pares con estas tarifas.
export function totalTenisCon(tarifas, n) {
  const pares = Number(n);
  if (!Number.isInteger(pares) || pares < 1) return 0;
  const { escalones, desde6 } = (tarifas || tarifasDelCodigo()).tenis;
  if (pares > escalones.length) return desde6 * pares;
  return escalones[pares - 1].total;
}

// El total estimado de tenis + envío en una zona. `faltan` es cuánto falta
// para el envío gratis (0 si ya llega).
export function estimar(tarifas, { pares = 0, zona = null } = {}) {
  const t = tarifas || tarifasDelCodigo();
  const subtotal = totalTenisCon(t, pares);
  const z = String(zona || '').toUpperCase();
  const minimo = t.minimos[z] ?? null;
  const costo = t.transporte[z] ?? null;
  if (minimo === null || costo === null) {
    return { subtotal, envio: null, gratis: false, total: subtotal, faltan: null, minimo: null };
  }
  const gratis = subtotal >= minimo;
  const envio = gratis ? 0 : costo;
  return { subtotal, envio, gratis, total: subtotal + envio, faltan: gratis ? 0 : minimo - subtotal, minimo };
}

// "Te faltan $X para envío gratis" solo cuando de verdad falta poco: a quien
// le faltan $700 no le ayuda, le estorba.
export const FALTA_POCO = 200;
export const faltaPoco = (e) => !!e && e.subtotal > 0 && e.faltan > 0 && e.faltan <= FALTA_POCO;

// "desde $450 en zonas A, B, C, D y E, y desde $900 en zonas F y G" — armado de la configuración, para no escribirlo a mano.
export function textoEnvioGratis(minimos = MINIMO_POR_ZONA) {
  const grupos = [];
  for (const z of Object.keys(minimos)) {
    const g = grupos.find((x) => x.minimo === minimos[z]);
    if (g) g.zonas.push(z); else grupos.push({ minimo: minimos[z], zonas: [z] });
  }
  const y = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}` : l[0]);
  const partes = grupos.map((g) => `desde ${pesos(g.minimo)} en ${g.zonas.length > 1 ? 'zonas' : 'la zona'} ${y(g.zonas)}`);
  return partes.length > 1 ? `${partes.slice(0, -1).join(', ')}, y ${partes[partes.length - 1]}` : partes[0];
}
