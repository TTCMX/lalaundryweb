// El catálogo de precios que publica el sitio.
//
// Es la lista pública: lo que anuncia lalaundry.xyz/catalogo y lo que el bot
// del chat puede cotizar. Lo que de verdad se cobra en caja sale de la tabla
// `skus` de operaciones, que es otra base y otro proyecto.
//
// ESPEJO: laundry-os/lib/catalogo.js tiene una copia idéntica. Está allá
// porque la app de operaciones compara esta lista contra `skus` todos los
// días y avisa si se despegan — sin la copia no tendría contra qué comparar.
// Si cambia un precio, cambia en las dos; las pruebas de los dos lados son
// las mismas a propósito, para que la copia vieja falle.
//
// POR QUÉ EXISTE: vivía dentro de src/pages/Catalogo.jsx, donde no lo podía
// leer nadie más. Por eso el bot solo sabía cotizar tenis y todo lo demás
// —incluido el kilo de ropa, que es la pregunta más común— le salía "no sé".
// No estaba tonto: estaba sin datos. Ahora la página se dibuja de aquí y el
// bot cotiza de aquí, así que no se pueden separar.
//
// Los campos que no son el precio:
//
//   `cotizacion`  no tiene precio de lista (`precio: null`): se cotiza
//                 viendo la prenda. Se escribe "Por cotización".
//   `desde`       no tiene precio cerrado. Importa decirlo: "una sala desde
//                 $900" es una respuesta útil; "una sala $900" es una promesa
//                 que no se puede cumplir sin ver el mueble.
//   `recargo`     se suma a otra prenda, no se cobra solo.
//   `escalonado`  el precio baja por volumen y sale de precios-publicos.js,
//                 no de `precio` (que es el de una pieza, para la lista).
//   `sinonimos`   cómo lo escribe la gente, no cómo lo llamamos nosotros:
//                 "mis tennis", "una colcha", "lavar al kilo".
//   `nota`        contexto para el bot. No se muestra en la página.

import { TENIS_ESCALONES, resumenTenis, pesos } from './precios-publicos.js';

export const CATALOGO = [
  // Lavandería
  { nombre: 'Ropa y ropa de cama', categoria: 'Lavandería', precio: 50, unidad: 'kg',
    detalle: 'Por kg', sinonimos: ['ropa', 'granel', 'kilo', 'kilos', 'lavanderia', 'sabanas', 'cama'] },
  { nombre: 'Edredón', categoria: 'Lavandería', precio: 200, unidad: 'pieza',
    detalle: 'Cualquier tamaño, mismo precio',
    sinonimos: ['edredon', 'colcha', 'cobija', 'cobertor'] },
  { nombre: 'Tenis', categoria: 'Lavandería', precio: TENIS_ESCALONES[0].total, unidad: 'par', escalonado: true,
    detalle: `Por par. ${resumenTenis()}`,
    nota: 'El precio por par baja entre más pares vengan en la misma recolección.',
    sinonimos: ['tenis', 'sneakers', 'zapatillas', 'zapato deportivo', 'calzado deportivo'] },
  { nombre: 'Gorras', categoria: 'Lavandería', precio: 110, unidad: 'pieza',
    detalle: 'Gamuza y ante +$20', sinonimos: ['gorra', 'cachucha'] },
  { nombre: 'Almohada', categoria: 'Lavandería', precio: 200, unidad: 'pieza',
    detalle: 'Cualquier tamaño, mismo precio', sinonimos: ['almohadas', 'cojin'] },
  { nombre: 'Mochila', categoria: 'Lavandería', precio: 180, unidad: 'pieza',
    detalle: 'Grande o maleta $220, de cuero $250', sinonimos: ['mochilas', 'maleta', 'backpack'] },
  { nombre: 'Cubrecolchón', categoria: 'Lavandería', precio: 350, unidad: 'pieza',
    detalle: 'Cualquier tamaño, mismo precio',
    sinonimos: ['cubrecolchon', 'protector de colchon'] },
  { nombre: 'Sneakers — lavado en seco', categoria: 'Lavandería', precio: 300, unidad: 'par',
    nota: 'Es distinto del lavado normal de tenis, que es más barato y por volumen.',
    sinonimos: ['lavado en seco de tenis', 'sneakers en seco', 'tenis en seco'] },
  { nombre: 'Botas — lavado en seco', categoria: 'Lavandería', precio: 300, unidad: 'par',
    sinonimos: ['botas', 'bota'] },

  // Tintorería
  { nombre: 'Saco', categoria: 'Tintorería', precio: 140, unidad: 'pieza', sinonimos: ['sacos', 'blazer'] },
  { nombre: 'Vestido', categoria: 'Tintorería', precio: 200, unidad: 'pieza', sinonimos: ['vestidos'] },
  { nombre: 'Suéter', categoria: 'Tintorería', precio: 130, unidad: 'pieza', sinonimos: ['sueter', 'sueteres', 'jersey'] },
  { nombre: 'Pantalón', categoria: 'Tintorería', precio: 140, unidad: 'pieza', sinonimos: ['pantalon', 'pantalones', 'jeans'] },
  { nombre: 'Falda', categoria: 'Tintorería', precio: 110, unidad: 'pieza', sinonimos: ['faldas'] },
  { nombre: 'Camisa', categoria: 'Tintorería', precio: 110, unidad: 'pieza', sinonimos: ['camisas', 'blusa', 'blusas'] },
  { nombre: 'Abrigo', categoria: 'Tintorería', precio: 230, unidad: 'pieza', sinonimos: ['abrigos'] },
  { nombre: 'Gabardina', categoria: 'Tintorería', precio: 250, unidad: 'pieza', sinonimos: ['gabardinas', 'trench'] },
  { nombre: 'Corbata', categoria: 'Tintorería', precio: 110, unidad: 'pieza', sinonimos: ['corbatas'] },
  { nombre: 'Chamarra de piel', categoria: 'Tintorería', precio: 900, unidad: 'pieza',
    sinonimos: ['chamarra', 'chaqueta de piel', 'cuero'] },
  { nombre: 'Seda o lino', categoria: 'Tintorería', precio: 40, unidad: 'pieza', recargo: true,
    detalle: 'Recargo sobre prenda de tintorería',
    nota: 'Se suma al precio de la prenda; no es un precio por sí solo.',
    sinonimos: ['seda', 'lino'] },

  // Otros servicios
  { nombre: 'Planchado', categoria: 'Otros servicios', precio: 50, unidad: 'pieza', sinonimos: ['planchar', 'plancha'] },
  { nombre: 'Planchado largo', categoria: 'Otros servicios', precio: 60, unidad: 'pieza',
    sinonimos: ['planchado de prenda larga'] },
  { nombre: 'Desmanchado', categoria: 'Otros servicios', precio: 100, unidad: 'pieza',
    detalle: 'Por pieza', sinonimos: ['desmanchar', 'mancha', 'quitar mancha'] },
  { nombre: 'Planchado de mantel', categoria: 'Otros servicios', precio: 140, unidad: 'm²',
    detalle: 'Por m²', sinonimos: ['mantel', 'manteles'] },
  { nombre: 'Transporte sencillo', categoria: 'Otros servicios', precio: 70, unidad: 'viaje',
    sinonimos: ['envio', 'transporte'] },
  { nombre: 'Suelas amarillas', categoria: 'Otros servicios', precio: 200, unidad: 'par',
    nota: 'Para suelas que ya se pusieron amarillas.', sinonimos: ['suela amarilla', 'blanquear suelas'] },
  { nombre: 'Lavado a mano', categoria: 'Otros servicios', precio: 70, unidad: 'prenda',
    detalle: 'Por prenda', sinonimos: ['a mano'] },
  { nombre: 'Teñido', categoria: 'Otros servicios', precio: 300, unidad: 'prenda', desde: true,
    sinonimos: ['tenir', 'tinte'] },
  { nombre: 'Vestido de novia', categoria: 'Otros servicios', precio: 1500, unidad: 'pieza', desde: true,
    sinonimos: ['novia', 'vestido de boda'] },
  { nombre: 'Lavado enzimático', categoria: 'Otros servicios', precio: 100, unidad: 'prenda', desde: true,
    sinonimos: ['enzimatico'] },

  // Bolsas (desde el 31-dic-2026). Reemplazan a las tres entradas que había
  // —mantenimiento en Lavandería, bolsa de mano en Tintorería y "Bolsa desde
  // $140" en Otros servicios— con un nivel por tipo de bolsa. El nivel se
  // decide viéndola, así que el bot no puede escogerlo: da la tabla.
  { nombre: 'Essential', categoria: 'Bolsas', precio: 300, unidad: 'pieza',
    nota: 'El nivel (Essential, Select, Premium, Luxury, Haute Couture) se define viendo la bolsa: depende de marca, material y estado. No lo adivines; da los cinco niveles.',
    sinonimos: ['bolsa', 'bolsas', 'bolsa de mano', 'mantenimiento de bolsa', 'limpieza de bolsa', 'bolso', 'cartera'] },
  { nombre: 'Select', categoria: 'Bolsas', precio: 500, unidad: 'pieza', sinonimos: [] },
  { nombre: 'Premium', categoria: 'Bolsas', precio: 800, unidad: 'pieza', sinonimos: [] },
  { nombre: 'Luxury', categoria: 'Bolsas', precio: 1200, unidad: 'pieza', sinonimos: [] },
  { nombre: 'Haute Couture', categoria: 'Bolsas', precio: null, unidad: 'pieza', cotizacion: true,
    nota: 'No tiene precio de lista: se cotiza viendo la bolsa.', sinonimos: [] },

  // Limpieza en tu hogar
  { nombre: 'Salas', categoria: 'Limpieza en tu hogar', precio: 900, unidad: 'sala', desde: true,
    detalle: '3 plazas', sinonimos: ['sala', 'sillon', 'sofa'] },
  { nombre: 'Tapetes', categoria: 'Limpieza en tu hogar', precio: 600, unidad: 'tapete', desde: true,
    detalle: '3m²', sinonimos: ['tapete', 'alfombra'] },
  { nombre: 'Colchones', categoria: 'Limpieza en tu hogar', precio: 900, unidad: 'colchón', desde: true,
    sinonimos: ['colchon'] },
];

export const NOTAS_CATEGORIA = {
  'Lavandería': 'Recolección y entrega en 4 días (72 h VIP)',
  'Tintorería': 'No disponible en zonas F y G',
  'Bolsas': 'El nivel se define al ver tu bolsa: marca, material y estado',
  'Limpieza en tu hogar': 'Se realiza en tu domicilio, sin recolección',
};

// El precio como se escribe, para la página y para el bot. Un recargo lleva
// `+` y un precio abierto lleva "Desde": las dos cosas cambian lo que el
// cliente entiende, no solo cómo se ve.
export function precioTexto(item) {
  if (!item) return '';
  if (item.cotizacion) return 'Por cotización';
  if (item.recargo) return `+${pesos(item.precio)}`;
  if (item.desde) return `Desde ${pesos(item.precio)}`;
  return pesos(item.precio);
}

// Las categorías en el orden en que aparecen arriba, con sus artículos. Es lo
// que dibuja /catalogo.
export function porCategoria() {
  const orden = [];
  const mapa = new Map();
  for (const item of CATALOGO) {
    if (!mapa.has(item.categoria)) {
      mapa.set(item.categoria, []);
      orden.push(item.categoria);
    }
    mapa.get(item.categoria).push(item);
  }
  return orden.map((nombre) => ({
    nombre,
    nota: NOTAS_CATEGORIA[nombre] || '',
    items: mapa.get(nombre),
  }));
}

// ─── Búsqueda ─────────────────────────────────────────────────────────────

// Para comparar lo que escribe la gente contra el catálogo: sin acentos, sin
// mayúsculas y sin plurales obvios. "Edredón" y "edredones" son lo mismo.
const normalizar = (s) =>
  String(s ?? '').toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ').trim();

const singular = (p) => p.replace(/(es|s)$/, '');

const palabrasDe = (texto) => normalizar(texto).split(' ').map(singular).filter((p) => p.length > 2);

// Busca un concepto del catálogo a partir de lo que escribió el cliente.
// Devuelve null si no hay nada parecido — que es una respuesta válida y mejor
// que adivinar.
//
// CÓMO DECIDE: gana el candidato que empata MÁS palabras, y entre empates el
// que quede más completo. Ese orden es el que hace que "lavado en seco de mis
// sneakers" caiga en el lavado en seco (dos palabras) y no en los tenis
// normales (una), mientras "unos tenis" sigue cayendo en los tenis. Se pide
// que al menos la mitad del candidato empate: menos que eso es casualidad.
export function buscarEnCatalogo(concepto) {
  const palabras = palabrasDe(concepto);
  if (!palabras.length) return null;

  let mejor = null;
  let mejorEmpates = 0;
  let mejorCobertura = 0;

  for (const item of CATALOGO) {
    for (const cand of [item.nombre, ...(item.sinonimos || [])]) {
      const suyas = palabrasDe(cand);
      if (!suyas.length) continue;
      const empates = suyas.filter((p) => palabras.includes(p)).length;
      if (!empates) continue;
      const cobertura = empates / suyas.length;
      if (cobertura < 0.5) continue;
      if (empates > mejorEmpates || (empates === mejorEmpates && cobertura > mejorCobertura)) {
        mejor = item;
        mejorEmpates = empates;
        mejorCobertura = cobertura;
      }
    }
  }

  return mejor;
}
