// Un lector de Markdown chiquito, solo para los textos legales.
//
// Los Términos se guardan como Markdown (src/legal/terminos.md) para que
// la próxima versión se pegue tal cual la manda el abogado, sin tocar
// código. Solo entiende lo que esos textos usan: títulos #/##, párrafos,
// listas con "-", tablas con "|", **negritas** y "---". No arma HTML con
// cadenas: devuelve bloques que la página dibuja con React, así que nada
// del texto se interpreta como código.

const esFilaTabla = (l) => /^\s*\|.*\|\s*$/.test(l);
const esSeparadorTabla = (l) => /^\s*\|(\s*:?-{3,}:?\s*\|)+\s*$/.test(l);
const celdas = (l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

// "**Hola** mundo" → [{ texto: 'Hola', fuerte: true }, { texto: ' mundo' }]
export function enLinea(texto) {
  const partes = [];
  const re = /\*\*(.+?)\*\*/g;
  let ultimo = 0;
  for (let m = re.exec(texto); m; m = re.exec(texto)) {
    if (m.index > ultimo) partes.push({ texto: texto.slice(ultimo, m.index) });
    partes.push({ texto: m[1], fuerte: true });
    ultimo = m.index + m[0].length;
  }
  if (ultimo < texto.length) partes.push({ texto: texto.slice(ultimo) });
  return partes;
}

// "1. Servicios" → "servicios"; "34. Identificación del proveedor" →
// "identificacion-del-proveedor". Para los enlaces del índice.
export const ancla = (titulo) =>
  titulo.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/^\d+\.\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Un dato por llenar, como "**RFC:** [RFC del proveedor]". No se publica:
// en un texto legal, un corchete con instrucciones se ve peor que no
// poner el renglón. Cuando se llene en el .md, aparece solo.
export const esPendiente = (texto) => /^\*\*[^*]+\*\*\s*\[[^\]]+\]\s*$/.test(texto.trim());

export function leerMarkdown(md) {
  const lineas = String(md || '').replace(/\r\n?/g, '\n').split('\n');
  const bloques = [];
  let i = 0;
  while (i < lineas.length) {
    const l = lineas[i];
    if (!l.trim()) { i++; continue; }
    if (/^#\s+/.test(l)) { bloques.push({ tipo: 'h1', texto: l.replace(/^#\s+/, '').trim() }); i++; continue; }
    if (/^##\s+/.test(l)) {
      const texto = l.replace(/^##\s+/, '').trim();
      bloques.push({ tipo: 'h2', texto, id: ancla(texto) });
      i++; continue;
    }
    if (/^-{3,}\s*$/.test(l)) { bloques.push({ tipo: 'hr' }); i++; continue; }
    if (/^\s*-\s+/.test(l)) {
      const items = [];
      while (i < lineas.length && /^\s*-\s+/.test(lineas[i])) {
        items.push(enLinea(lineas[i].replace(/^\s*-\s+/, '').trim()));
        i++;
      }
      bloques.push({ tipo: 'ul', items });
      continue;
    }
    if (esFilaTabla(l) && esSeparadorTabla(lineas[i + 1] || '')) {
      const encabezado = celdas(l);
      const alinear = celdas(lineas[i + 1]).map((c) => (/:$/.test(c) ? 'right' : 'left'));
      i += 2;
      const filas = [];
      while (i < lineas.length && esFilaTabla(lineas[i])) { filas.push(celdas(lineas[i]).map(enLinea)); i++; }
      bloques.push({ tipo: 'tabla', encabezado: encabezado.map(enLinea), alinear, filas });
      continue;
    }
    // Párrafo: hasta la siguiente línea vacía o el siguiente bloque.
    const texto = [];
    while (i < lineas.length && lineas[i].trim() && !/^(#{1,2}\s|-{3,}\s*$|\s*-\s)/.test(lineas[i]) && !esFilaTabla(lineas[i])) {
      texto.push(lineas[i].trim());
      i++;
    }
    const junto = texto.join(' ');
    if (!esPendiente(junto)) bloques.push({ tipo: 'p', partes: enLinea(junto) });
  }
  return bloques;
}
