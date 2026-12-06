import { useEffect, useRef, useState } from 'react';
import PageHero from '../components/PageHero.jsx';
import { CheckIcon } from '../components/Icon.jsx';
import styles from './Membresia.module.css';
// Los planes salen de server/membresia.js: el bot del chat tiene que poder
// decir lo mismo que esta página, y dos copias de un precio se despegan.
import { NIVELES, PRECIOS, textoCobro } from '../../server/membresia.js';

// La app de operación vive en otro dominio y es quien habla con MercadoPago
// (necesita el access token, que nunca puede estar en el navegador).
const OPS_API = import.meta.env.VITE_OPS_API_URL || 'https://app.lalaundry.xyz';

// Los planes Founders ya no se ofrecen: se quitó el ?founders=1 con el que
// se llegaba a ellos. Siguen vivos en MercadoPago y en lib/planes.js de la
// app, porque quien ya está suscrito conserva su tarifa y sus beneficios —
// aquí solo se cerró la puerta para nuevos.
const slugDe = (nivel, periodo) => `${nivel}-${periodo}`;

const fmt = (n) => `$${n.toLocaleString('es-MX')}`;


export default function Membresia() {
  const [periodo, setPeriodo] = useState('mes');
  const [elegido, setElegido] = useState(null); // slug del plan
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const formRef = useRef(null);

  // El formulario vive debajo de las tarjetas; en móvil (tarjetas apiladas)
  // elegir el plan de arriba lo dejaba fuera de pantalla y parecía que el
  // botón no hacía nada. Al elegir, la página baja sola hasta él.
  useEffect(() => {
    if (elegido) formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [elegido]);

  const nivelesVisibles = Object.entries(NIVELES).filter(
    ([nivel]) => PRECIOS[slugDe(nivel, periodo)]
  );

  const suscribir = async () => {
    if (telefono.replace(/\D/g, '').length < 10) {
      setError('Necesitamos tu WhatsApp a 10 dígitos para ligar la membresía a tu cuenta.');
      return;
    }
    setEnviando(true);
    setError('');
    try {
      const res = await fetch(`${OPS_API}/api/crear-suscripcion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: elegido, nombre, tel: telefono, email: email || undefined }),
      });
      const data = await res.json().catch(() => null);
      if (data?.init_point) {
        // El checkout de MercadoPago no conserva nada nuestro, así que hay
        // que recordar de este lado quién arrancó el flujo para poder ligar
        // la suscripción cuando el cliente regrese (ver MembresiaGracias).
        // Es un folio cifrado, no el id del cliente. Si se pierde (otro
        // navegador, modo privado), la página de gracias pide el WhatsApp.
        try {
          if (data.folio) localStorage.setItem('tcc_suscripcion_folio', data.folio);
          localStorage.setItem('tcc_suscripcion_tel', telefono.replace(/\D/g, '').slice(-10));
        } catch { /* modo privado: la página de gracias pide el WhatsApp */ }
        window.location.href = data.init_point;
        return;
      }
      setError(
        res.status === 429
          ? 'Demasiados intentos seguidos. Espera un minuto y vuelve a intentar.'
          : 'No pudimos iniciar tu membresía. Intenta de nuevo en un momento.'
      );
    } catch {
      setError('No pudimos conectarnos. Revisa tu conexión e intenta de nuevo.');
    }
    setEnviando(false);
  };

  return (
    <>
      <PageHero
        badge="Membresía"
        title="Lava sin pensarlo"
        text="Descuento en todas tus compras, promociones exclusivas y acceso anticipado a lo nuevo. Cancela cuando quieras."
        maxWidth={600}
      />

      <section className={styles.section}>
        <div className={styles.toggle}>
          {[
            { key: 'mes', label: 'Mensual' },
            { key: 'anio', label: 'Anual' },
          ].map((p) => (
            <button
              key={p.key}
              className={periodo === p.key ? `${styles.toggleBtn} ${styles.toggleActivo}` : styles.toggleBtn}
              onClick={() => {
                setPeriodo(p.key);
                setElegido(null);
              }}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className={styles.planes}>
          {nivelesVisibles.map(([nivel, info]) => {
            const slug = slugDe(nivel, periodo);
            const precio = PRECIOS[slug];
            const mensualDelMismoNivel = PRECIOS[slugDe(nivel, 'mes')];
            const ahorro =
              periodo === 'anio' && mensualDelMismoNivel
                ? mensualDelMismoNivel.precio * 12 - precio.precio
                : 0;

            return (
              <div
                key={nivel}
                className={info.destacado ? `${styles.plan} ${styles.planDestacado}` : styles.plan}
              >
                {info.destacado && <span className={styles.cinta}>Más elegido</span>}
                <h2 className={styles.planNombre}>{info.nombre}</h2>
                <p className={styles.planResumen}>{info.resumen}</p>

                <div className={styles.precioFila}>
                  <span className={styles.precio}>{fmt(precio.precio)}</span>
                  <span className={styles.periodo}>/{periodo === 'mes' ? 'mes' : 'año'}</span>
                </div>
                {precio.prueba && <span className={styles.prueba}>Primeros 30 días gratis</span>}
                {ahorro > 0 && <span className={styles.ahorro}>Ahorras {fmt(ahorro)} al año</span>}

                <ul className={styles.beneficios}>
                  {info.beneficios.map((b) => (
                    <li key={b} className={styles.beneficio}>
                      <span className={styles.check}>
                        <CheckIcon size={12} />
                      </span>
                      {b}
                    </li>
                  ))}
                </ul>

                <button
                  className={info.destacado ? `${styles.cta} ${styles.ctaDestacado}` : styles.cta}
                  onClick={() => {
                    setElegido(slug);
                    setError('');
                  }}
                >
                  {elegido === slug ? 'Plan elegido' : 'Elegir este plan'}
                </button>
              </div>
            );
          })}
        </div>

        {elegido && (
          <div className={styles.form} ref={formRef} style={{ scrollMarginTop: 16 }}>
            <h3 className={styles.formTitulo}>Últimos datos</h3>
            <p className={styles.formTexto}>
              Usamos tu WhatsApp para ligar la membresía a tu cuenta — es el mismo número con el
              que agendas tus recolecciones.
            </p>

            <label className={styles.label}>Nombre</label>
            <input
              className={styles.input}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Juan Pérez"
            />

            <label className={styles.label}>WhatsApp</label>
            <input
              className={styles.input}
              type="tel"
              inputMode="numeric"
              value={telefono}
              onChange={(e) => {
                setTelefono(e.target.value);
                setError('');
              }}
              placeholder="55 1234 5678"
            />

            <label className={styles.label}>Correo (opcional)</label>
            <input
              className={styles.input}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
            />

            {/* Lo que PROFECO pide que se informe ANTES de contratar un cobro
                recurrente (y la sección 26 de los términos): cuánto, cada
                cuándo, que es automático y cómo se cancela. Se arma del
                precio del plan elegido, así no se queda viejo. */}
            <p className={styles.cobro}>{textoCobro(elegido)}</p>
            {error && <p className={styles.error}>{error}</p>}

            <button className={styles.submit} onClick={suscribir} disabled={enviando}>
              {enviando ? 'Preparando tu pago…' : 'Continuar a MercadoPago →'}
            </button>
            <p className={styles.legal}>
              El cobro lo procesa MercadoPago con la tarjeta que registres. Puedes cancelar cuando
              quieras desde tu cuenta de MercadoPago o desde{' '}
              <a href="https://app.lalaundry.xyz/miorden" target="_blank" rel="noopener noreferrer">Mi pedido</a>,
              y conservas los beneficios hasta que termine el periodo que ya pagaste. Al continuar
              aceptas los <a href="/terminos" target="_blank" rel="noopener noreferrer">Términos y condiciones</a>.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
