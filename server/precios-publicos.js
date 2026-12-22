// El precio de los tenis que el sitio ANUNCIA. Una sola cifra.
//
// DESDE EL 31-DIC-2026 (precios 2027): el lavado de tenis cuesta $200 el par,
// sin importar cuántos pares vengan. Se acabó la promoción por volumen
// (1 par $150 · 2 $280 · 3 $390 · 4 $480 · 5 $550 · 6 o más a $100) y con
// ella el transporte rebajado que traía en las zonas A, B y C: los tenis
// pagan transporte como cualquier otro pedido.
//
// POR QUÉ ES UNA CIFRA Y NO UNA TABLA: con la promo, este archivo era la
// escala que anunciaban la portada, /catalogo, /agendar y el bot. Sin promo
// no hay escala que anunciar, y dejar la forma de tabla con todos los
// renglones iguales era invitar a que alguien pintara "2 pares $400" como si
// fuera una oferta.
//
// YA NO ES ESPEJO de laundry-os/lib/precios-publicos.js. Lo era cuando el
// sitio y la caja cobraban la misma escala. El cambio de 2027 se hizo solo en
// la página, a decisión de Jaime: la caja se actualiza aparte, desde /admin.
// Mientras no se actualice, /agendar lo anota en los logs (ver tarifas.js) y
// la revisión diaria de la app avisa la diferencia por correo.

export const TENIS_PAR = 200;

// Lo que cuestan `n` pares. Null si `n` no es una cantidad de pares.
export function totalTenis(n) {
  const pares = Number(n);
  if (!Number.isInteger(pares) || pares < 1) return null;
  return TENIS_PAR * pares;
}

export const pesos = (n) => `$${Number(n || 0).toLocaleString('es-MX')}`;
