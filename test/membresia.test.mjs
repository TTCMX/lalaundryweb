// Los planes que anuncia /membresia.
import { t, resumen } from './_t.mjs';
import { PRECIOS, textoCobro } from '../server/membresia.js';

// ESPEJO de laundry-os/lib/planes.js (precio y prueba): la revisión diaria
// de allá compara esos números contra MercadoPago. Si cambias uno aquí,
// cámbialo allá y en el plan de MercadoPago.
t('espejo de lib/planes.js',
  PRECIOS['plus-mes'].precio === 59 && PRECIOS['plus-anio'].precio === 499
  && PRECIOS['vip-mes'].precio === 149 && PRECIOS['vip-anio'].precio === 1199
  && PRECIOS['plus-mes'].prueba && PRECIOS['vip-mes'].prueba && !PRECIOS['plus-anio'].prueba && !PRECIOS['vip-anio'].prueba);
t('mensual con prueba: hoy nada, después cada mes',
  textoCobro('vip-mes') === 'Hoy no se te cobra nada. Después de 30 días gratis, se cobran $149 cada mes de forma automática hasta que canceles.');
t('anual: hoy y cada año',
  textoCobro('vip-anio') === 'Hoy se cobran $1,199 y después $1,199 cada año de forma automática hasta que canceles.');
t('plan que no existe: nada', textoCobro('founders') === '');

resumen('membresía');
