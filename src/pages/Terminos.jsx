import { useEffect, useMemo } from 'react';
import texto from '../legal/terminos.md?raw';
import { leerMarkdown } from '../lib/markdown.js';
import styles from './Terminos.module.css';

// Términos y Condiciones. El texto vive en src/legal/terminos.md: para una
// versión nueva se reemplaza ese archivo y ya, la página se arma sola.

const Linea = ({ partes }) => partes.map((p, i) => (p.fuerte ? <strong key={i}>{p.texto}</strong> : <span key={i}>{p.texto}</span>));

function Bloque({ b }) {
  switch (b.tipo) {
    case 'h2': return <h2 id={b.id} className={styles.h2}>{b.texto}</h2>;
    case 'p': return <p className={styles.p}><Linea partes={b.partes} /></p>;
    case 'ul': return <ul className={styles.ul}>{b.items.map((it, i) => <li key={i}><Linea partes={it} /></li>)}</ul>;
    case 'hr': return <hr className={styles.hr} />;
    case 'tabla':
      return (
        <div className={styles.tablaCaja}>
          <table className={styles.tabla}>
            <thead><tr>{b.encabezado.map((c, i) => <th key={i} style={{ textAlign: b.alinear[i] }}><Linea partes={c} /></th>)}</tr></thead>
            <tbody>{b.filas.map((f, i) => <tr key={i}>{f.map((c, j) => <td key={j} style={{ textAlign: b.alinear[j] }}><Linea partes={c} /></td>)}</tr>)}</tbody>
          </table>
        </div>
      );
    default: return null;
  }
}

export default function Terminos() {
  const bloques = useMemo(() => leerMarkdown(texto), []);
  const titulo = bloques.find((b) => b.tipo === 'h1')?.texto || 'Términos y Condiciones';
  const secciones = bloques.filter((b) => b.tipo === 'h2');

  useEffect(() => {
    const antes = document.title;
    document.title = titulo;
    return () => { document.title = antes; };
  }, [titulo]);

  return (
    <section className={styles.section}>
      <article className={styles.card}>
        <h1 className={styles.h1}>{titulo.replace(/\s*\|\s*La Laundry$/, '')}</h1>
        <details className={styles.indice}>
          <summary>Índice · {secciones.length} secciones</summary>
          <ol>
            {secciones.map((s) => (
              <li key={s.id}><a href={`#${s.id}`}>{s.texto.replace(/^\d+\.\s*/, '')}</a></li>
            ))}
          </ol>
        </details>
        {bloques.filter((b) => b.tipo !== 'h1').map((b, i) => <Bloque key={i} b={b} />)}
      </article>
    </section>
  );
}
