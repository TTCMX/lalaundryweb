// Los planes de The Clean Club.
//
// Vivían dentro de src/pages/Membresia.jsx, igual que vivía ahí el catálogo:
// donde no los puede leer nadie más. El bot del chat tiene que poder decir
// cuánto cuesta la membresía y qué incluye sin que esos números se vuelvan a
// teclear en el prompt, que es la copia que peor se queda atrás porque el bot
// la dice con toda seguridad.
//
// Los slugs son los mismos que entiende /api/crear-suscripcion (ver
// lib/planes.js en laundry-os). Los planes Founders ya no se ofrecen: siguen
// vivos allá porque quien ya está suscrito conserva su tarifa, pero aquí la
// puerta está cerrada para nuevos.

export const NIVELES = {
  plus: {
    nombre: 'The Clean Club +',
    resumen: 'Para quien lava seguido y quiere descuento fijo en todo.',
    descuento: 10,
    beneficios: [
      '10% de descuento en todas tus compras',
      'Promociones exclusivas para miembros todos los meses',
      'Acceso a preventas y lanzamientos',
      'Acumula 5% en puntos en cada pedido',
    ],
  },
  vip: {
    nombre: 'The Clean Club VIP',
    resumen: 'El nivel más completo: mayor descuento, promociones permanentes y atención prioritaria.',
    destacado: true,
    descuento: 25,
    beneficios: [
      '25% de descuento en todas tus compras',
      'Promociones permanentes exclusivas para miembros VIP',
      'Acceso anticipado a nuevos servicios y productos',
      'Atención prioritaria',
      'Tus pedidos listos en 72 horas (los demás, en 4 días)',
      'Acumula 5% en puntos en cada pedido',
    ],
  },
};

export const PRECIOS = {
  'plus-mes': { precio: 59, prueba: true },
  'plus-anio': { precio: 499 },
  'vip-mes': { precio: 149, prueba: true },
  'vip-anio': { precio: 1199 },
};

// Cuánto y cada cuándo se cobra un plan, en palabras, para decirlo ANTES de
// mandar a pagar (lo pide PROFECO para cobros recurrentes y la sección 26 de
// los términos):
//   "Hoy no se te cobra nada. Después de 30 días gratis, se cobran $149 cada
//    mes de forma automática hasta que canceles."
const pesosPlan = (n) => `$${n.toLocaleString('es-MX')}`;
export function textoCobro(slug) {
  const p = PRECIOS[slug];
  if (!p) return '';
  const cada = slug.endsWith('-anio') ? 'cada año' : 'cada mes';
  return p.prueba
    ? `Hoy no se te cobra nada. Después de 30 días gratis, se cobran ${pesosPlan(p.precio)} ${cada} de forma automática hasta que canceles.`
    : `Hoy se cobran ${pesosPlan(p.precio)} y después ${pesosPlan(p.precio)} ${cada} de forma automática hasta que canceles.`;
}

// Lo que el bot puede decir de memoria sin inventar: nivel, cuánto al mes y
// qué descuento da.
export const RESUMEN_PLANES = () =>
  Object.entries(NIVELES).map(([nivel, info]) => ({
    nombre: info.nombre,
    mensual: PRECIOS[`${nivel}-mes`].precio,
    anual: PRECIOS[`${nivel}-anio`].precio,
    descuento: info.descuento,
    prueba: !!PRECIOS[`${nivel}-mes`].prueba,
  }));

// Lo que recibe quien invita, cuando su referido hace su primer pedido.
export const CREDITO_REFERIDO = 50;
