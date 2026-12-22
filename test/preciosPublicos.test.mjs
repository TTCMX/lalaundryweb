// El precio de los tenis que anuncia el sitio.
//
// Desde el 31-dic-2026 es una sola cifra: $200 el par, sin promoción por
// volumen. Esto es dinero de verdad: anunciar de menos es trabajar gratis y
// anunciar de más espanta al cliente.
//
// YA NO ES ESPEJO de laundry-os/test/preciosPublicos.test.mjs: la caja tenía
// la misma escala que el sitio y el precio 2027 se cambió solo en la página.
import { t, resumen } from './_t.mjs';
import { TENIS_PAR, totalTenis, pesos } from '../server/precios-publicos.js';

// ── El precio acordado ────────────────────────────────────────────────────
// Escrito a mano a propósito: cambiarlo aquí tiene que ser una decisión.
t('un par cuesta 200', TENIS_PAR === 200 && totalTenis(1) === 200);
t('tres pares, 600: ya no hay promoción por volumen', totalTenis(3) === 600);
t('seis pares, 1200: tampoco a partir de seis', totalTenis(6) === 1200);
t('cada par cuesta lo mismo sin importar cuántos vengan',
  [1, 2, 3, 5, 6, 10, 20].every((n) => totalTenis(n) / n === 200));

// ── Cantidades que no son cantidades ──────────────────────────────────────
t('cero pares no tiene precio', totalTenis(0) === null);
t('ni una cantidad negativa', totalTenis(-3) === null);
t('ni medio par', totalTenis(2.5) === null);
t('ni texto', totalTenis('dos') === null);
t('ni null', totalTenis(null) === null && totalTenis(undefined) === null);
// Un "3" que llega como texto de un formulario sí es tres pares.
t('un número en texto sí cuenta', totalTenis('3') === 600);

// ── Formato ───────────────────────────────────────────────────────────────
t('los miles llevan coma', pesos(10000) === '$10,000');
t('cero es $0', pesos(0) === '$0');
t('sin argumento no truena', pesos() === '$0' && pesos(null) === '$0');

resumen('precios públicos');
