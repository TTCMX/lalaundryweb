import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckIcon } from '../components/Icon.jsx';
import { whatsappURL } from '../lib/contacto.js';
import styles from './Membresia.module.css';

const OPS_API = import.meta.env.VITE_OPS_API_URL || 'https://app.lalaundry.xyz';

const leer = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const borrar = () => {
  try {
    localStorage.removeItem('tcc_suscripcion_folio');
    localStorage.removeItem('tcc_suscripcion_tel');
    localStorage.removeItem('tcc_suscripcion_cliente'); // la llave de antes
  } catch { /* modo privado */ }
};

const ligar = async (cuerpo) => {
  const r = await fetch(`${OPS_API}/api/ligar-suscripcion`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  });
  const data = await r.json().catch(() => null);
  return { ok: !!data?.ok, error: data?.error || null, status: r.status };
};

// A donde regresa MercadoPago después de autorizar la suscripción.
//
// No es solo un "gracias": aquí se liga la membresía al cliente, SIN que
// nadie del equipo intervenga. El checkout de MercadoPago descarta cualquier
// dato nuestro; lo único en común es el preapproval_id de esta URL. Se junta
// con:
//   1. el folio que guardó la página de membresía antes de mandar a pagar, o
//   2. si ese folio se perdió (pagó en la app de MercadoPago y regresó a otro
//      navegador, o en modo privado), el WhatsApp que el cliente escribe aquí.
// Solo si ninguna de las dos funciona se le ofrece escribirnos, con el folio
// de MercadoPago ya en el mensaje para que nadie tenga que buscarlo.
export default function MembresiaGracias() {
  const [params] = useSearchParams();
  const preapprovalId = params.get('preapproval_id');
  // ligando | listo | pedirTel | ayuda
  const [estado, setEstado] = useState(preapprovalId ? 'ligando' : 'ayuda');
  const [tel, setTel] = useState(() => leer('tcc_suscripcion_tel') || '');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!preapprovalId) return;
    const folio = leer('tcc_suscripcion_folio');
    const telGuardado = leer('tcc_suscripcion_tel');
    let vivo = true;
    const intento = folio
      ? ligar({ preapprovalId, folio })
      : telGuardado
        ? ligar({ preapprovalId, tel: telGuardado })
        : Promise.resolve({ ok: false });
    intento
      .then((r) => {
        if (!vivo) return;
        if (r.ok) { borrar(); setEstado('listo'); } else setEstado('pedirTel');
      })
      .catch(() => { if (vivo) setEstado('pedirTel'); });
    return () => { vivo = false; };
  }, [preapprovalId]);

  const ligarConTel = async () => {
    const t = tel.replace(/\D/g, '');
    if (t.length < 10) { setError('Escribe tu WhatsApp a 10 dígitos.'); return; }
    setEnviando(true); setError('');
    try {
      const r = await ligar({ preapprovalId, tel: t });
      if (r.ok) { borrar(); setEstado('listo'); }
      else if (r.status === 429) setError('Demasiados intentos. Espera un minuto y vuelve a intentar.');
      else setEstado('ayuda');
    } catch {
      setError('No pudimos conectarnos. Revisa tu conexión e intenta de nuevo.');
    }
    setEnviando(false);
  };

  const mensajeAyuda = `Hola, me acabo de suscribir a The Clean Club y mi membresía no quedó ligada.${preapprovalId ? ` Folio de Mercado Pago: ${preapprovalId}.` : ''}${tel ? ` Mi WhatsApp: ${tel.replace(/\D/g, '').slice(-10)}.` : ''}`;

  return (
    <section className={styles.section} style={{ paddingTop: 60 }}>
      <div className={styles.form} style={{ textAlign: 'center' }}>
        <span className={styles.check} style={{ width: 52, height: 52, margin: '0 auto 18px' }}>
          <CheckIcon size={26} />
        </span>
        <h1 className={styles.formTitulo}>¡Bienvenido al club!</h1>

        {estado === 'ligando' && <p className={styles.formTexto}>Estamos activando tu membresía…</p>}

        {estado === 'listo' && (
          <p className={styles.formTexto}>
            Tu membresía quedó activa y ligada a tu WhatsApp. Tus beneficios se aplican solos la
            próxima vez que agendes una recolección.
          </p>
        )}

        {estado === 'pedirTel' && (
          <div style={{ textAlign: 'left' }}>
            <p className={styles.formTexto} style={{ textAlign: 'center' }}>
              Tu pago quedó registrado. Para activar tus beneficios, confírmanos el WhatsApp con el
              que agendas tus recolecciones.
            </p>
            <label className={styles.label}>WhatsApp</label>
            <input
              className={styles.input}
              type="tel"
              inputMode="numeric"
              value={tel}
              onChange={(e) => { setTel(e.target.value); setError(''); }}
              onKeyDown={(e) => e.key === 'Enter' && ligarConTel()}
              placeholder="55 1234 5678"
            />
            {error && <p className={styles.error}>{error}</p>}
            <button className={styles.submit} onClick={ligarConTel} disabled={enviando}>
              {enviando ? 'Activando…' : 'Activar mi membresía'}
            </button>
          </div>
        )}

        {estado === 'ayuda' && (
          <>
            <p className={styles.formTexto}>
              Tu pago quedó registrado, pero no pudimos activar tu membresía automáticamente.
              Escríbenos y la activamos; el mensaje ya lleva tu folio.
            </p>
            <a href={whatsappURL(mensajeAyuda)} target="_blank" rel="noopener noreferrer"
              className={styles.submit} style={{ display: 'block', textDecoration: 'none' }}>
              Escribir por WhatsApp
            </a>
          </>
        )}

        {(estado === 'listo' || estado === 'ligando') && (
          <Link to="/agendar" className={styles.submit} style={{ display: 'block', textDecoration: 'none' }}>
            Agendar mi recolección →
          </Link>
        )}
        <p className={styles.legal}>
          Puedes cambiar tu tarjeta o cancelar tu membresía desde tu cuenta de Mercado Pago, o desde{' '}
          <a href="https://app.lalaundry.xyz/miorden">Mi pedido</a>.
        </p>
      </div>
    </section>
  );
}
