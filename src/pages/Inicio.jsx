import { Link } from 'react-router-dom';
import styles from './Inicio.module.css';
import { filasPromoTenis } from '../../server/precios-publicos.js';
import { CATALOGO } from '../../server/catalogo.js';
import { NIVELES } from '../../server/membresia.js';

const PASOS = [
  { n: '1', titulo: 'Agenda', desc: 'Ingresa tu dirección, teléfono y horario preferido.' },
  { n: '2', titulo: 'Recolectamos', desc: 'Pasamos por tus prendas en el horario elegido.' },
  { n: '3', titulo: 'Limpiamos', desc: 'Clasificamos y procesamos cada prenda con cuidado.' },
  { n: '4', titulo: 'Entregamos', desc: 'Recibes tu pedido listo en unas 72 horas.' },
];

const DATOS = [
  { valor: '72h', label: 'tiempo estimado de entrega' },
  { valor: '100%', label: 'a domicilio, sin filas' },
];

// Promos de membresía. El precio regular es el del catálogo ($150 por par de
// tenis, $50 el kilo de ropa), y el de 5 pares convive con la tabla
// escalonada de abajo: ahí son $550 para todo público y $500 para VIP.
//
// El kilo VIP no es una promo aparte: es el precio de lista con el
// descuento del nivel VIP, que es lo que cobra la caja. Se calcula de los
// dos números para que, si cambia cualquiera, el anuncio cambie solo.
// Antes decía $35 fijo y la caja cobraba otra cosa.
const KILO = CATALOGO.find((c) => c.unidad === 'kg' && /ropa/i.test(c.nombre)).precio;
const kiloVip = KILO * (1 - NIVELES.vip.descuento / 100);
const pesosKilo = (n) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

const PROMOS_MEMBRESIA = [
  {
    titulo: '5 pares de tenis',
    desc: 'Lava cinco pares en una misma recolección con precio de miembro.',
    precio: '$500',
    regular: '$750',
    soloVip: true,
  },
  {
    titulo: 'Lavado de ropa por kilo',
    desc: 'Tu ropa y ropa de cama, con tarifa preferente en cada recolección.',
    precio: pesosKilo(kiloVip),
    unidad: '/kg',
    regular: pesosKilo(KILO),
    soloVip: true,
  },
  {
    titulo: 'Limpieza en tu hogar',
    desc: 'Salas, tapetes y colchones, con la limpieza hecha en tu domicilio.',
    precio: '20%',
    nota: 'de descuento sobre el catálogo',
  },
];

// Se arma de los mismos números que cobra la caja (ver
// server/precios-publicos.js): así no se puede anunciar un precio y cobrar
// otro, que es justo lo que pasaba.
const PROMO_TENIS = filasPromoTenis();

export default function Inicio() {
  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroDecoration} />
        <div className={styles.heroContent}>
          <span className={styles.heroBadge}>Recolección y entrega a domicilio</span>
          <h1 className={styles.heroTitle}>Tu lavandería de confianza, directo a tu puerta.</h1>
          <p className={styles.heroText}>
            Lavado, tintorería y planchado con procesos claros y precios justos. Recogemos,
            limpiamos y entregamos en unas 72 horas.
          </p>
          <div className={styles.heroActions}>
            <Link to="/agendar" className={styles.btnPrimary}>
              Agendar recolección
            </Link>
            <Link to="/catalogo" className={styles.btnSecondary}>
              Ver catálogo y precios
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.steps}>
        <h2 className={styles.stepsTitle}>Cómo funciona</h2>
        <div className={styles.stepsGrid}>
          {PASOS.map((p) => (
            <div className={styles.step} key={p.n}>
              <div className={styles.stepNumber}>{p.n}</div>
              <h3 className={styles.stepTitle}>{p.titulo}</h3>
              <p className={styles.stepDesc}>{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Academy oculta temporalmente — se retoma más adelante. */}

      <section className={styles.promos} style={{ paddingBottom: 0 }}>
        <h2 className={styles.stepsTitle}>Exclusivo para miembros</h2>
        <div className={styles.vipGrid}>
          {PROMOS_MEMBRESIA.map((promo) => (
            <div className={styles.vipCard} key={promo.titulo}>
              <span className={styles.vipBadge}>
                ★ {promo.soloVip ? 'Solo VIP' : 'Miembros + y VIP'}
              </span>
              <h3 className={styles.promoTitle}>{promo.titulo}</h3>
              <p className={styles.promoDesc}>{promo.desc}</p>
              <div className={styles.vipPrecios}>
                <span className={styles.vipPrecio}>
                  {promo.precio}
                  {promo.unidad && <span className={styles.vipUnidad}>{promo.unidad}</span>}
                </span>
                <span className={styles.vipRegular}>
                  {promo.regular
                    ? <>antes <s>{promo.regular}{promo.unidad || ''}</s></>
                    : promo.nota}
                </span>
              </div>
            </div>
          ))}
        </div>
        <p className={styles.vipPie}>
          Estos precios son parte de la membresía The Clean Club.{' '}
          <Link to="/membresia" className={styles.vipLink}>Ver la membresía →</Link>
        </p>
      </section>

      <section className={styles.promos}>
        <h2 className={styles.stepsTitle}>Promociones activas</h2>
        <div className={styles.promosGrid}>
          <div className={styles.promoCard}>
            <span className={styles.promoBadge}>Promo</span>
            <h3 className={styles.promoTitle}>Lavado de tenis</h3>
            <p className={styles.promoDesc}>
              Entre más pares laves en una misma recolección, menos pagas de transporte.
            </p>
            <table className={styles.promoTable}>
              <thead>
                <tr>
                  <th># de pares</th>
                  <th>Precio</th>
                  <th>Transporte*</th>
                </tr>
              </thead>
              <tbody>
                {PROMO_TENIS.map((row) => (
                  <tr key={row.pares}>
                    <td>{row.pares}</td>
                    <td>{row.precio}</td>
                    <td>{row.transporte}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={styles.promoFootnote}>*Aplica para transporte en zona A, B y C.</p>
          </div>
          <div className={styles.promoCard}>
            <span className={styles.promoBadge}>Promo</span>
            <h3 className={styles.promoTitle}>Edredones y cubrecolchones</h3>
            <p className={styles.promoDesc}>
              Llévate 3 piezas y paga solo 2 — la de menor precio va gratis.
            </p>
            <div className={styles.promoHighlight}>3x2</div>
          </div>
        </div>
      </section>

      <section className={styles.ctaSection}>
        <div className={styles.ctaBanner}>
          <div>
            <h2 className={styles.ctaTitle}>¿Listo para agendar tu recolección?</h2>
            <p className={styles.ctaText}>Valida cobertura, elige horario y listo.</p>
            <Link to="/agendar" className={styles.btnPrimary} style={{ padding: '14px 28px', fontSize: 15 }}>
              Agendar ahora
            </Link>
          </div>
          <div className={styles.ctaStats}>
            {DATOS.map((d) => (
              <div className={styles.ctaStat} key={d.label}>
                <span className={styles.ctaStatValue}>{d.valor}</span>
                <span className={styles.ctaStatLabel}>{d.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
