// El lector de los textos legales.
import { readFileSync } from 'node:fs';
import { t, resumen } from './_t.mjs';
import { leerMarkdown, enLinea, ancla, esPendiente } from '../src/lib/markdown.js';

const md = readFileSync(new URL('../src/legal/terminos.md', import.meta.url), 'utf8');
const b = leerMarkdown(md);
const de = (tipo) => b.filter((x) => x.tipo === tipo);

t('un solo título', de('h1').length === 1);
t('las 35 secciones', de('h2').length === 35, String(de('h2').length));
t('versión 2026', b.some((x) => x.tipo === 'p' && x.partes.some((p) => p.fuerte && p.texto === 'Versión 2026')));
t('las 5 tablas', de('tabla').length === 5, String(de('tabla').length));
t('la tabla de modelos completa', de('tabla').some((x) => x.filas.length === 18));
t('New Balance: un solo renglón, los de gamuza', JSON.stringify(b).split('New Balance').length === 2 && JSON.stringify(b).includes('Todos los New Balance de gamuza'));
t('la depreciación alinea los % a la derecha', de('tabla').some((x) => x.alinear[1] === 'right' && x.filas[0][1][0].texto === '100%'));
t('anclas sin número ni acentos', ancla('34. Identificación del proveedor') === 'identificacion-del-proveedor');
t('anclas únicas', new Set(de('h2').map((h) => h.id)).size === 35);
t('negritas', JSON.stringify(enLinea('a **b** c')) === JSON.stringify([{ texto: 'a ' }, { texto: 'b', fuerte: true }, { texto: ' c' }]));
t('los datos por llenar no se publican', !/\[[A-ZÁÉÍÓÚa-z][^\]]*\]/.test(JSON.stringify(b.map((x) => x.partes || []).flat().map((p) => p.texto))));
t('…pero los llenos sí', JSON.stringify(b).includes('Nombre comercial:'));
t('esPendiente distingue', esPendiente('**RFC:** [RFC del proveedor]') && !esPendiente('**RFC:** ABC123456XYZ'));
t('el texto no trae HTML que se interprete', !de('p').some((p) => p.partes.some((x) => /<[a-z]/i.test(x.texto))));

t('la 35 trae sus cinco incisos', b.filter((x) => x.tipo === 'p' && x.partes[0]?.fuerte && /^[a-e]\) /.test(x.partes[0].texto)).length === 5);
t('se aceptan al agendar', JSON.stringify(b).includes('se aceptan al agendar un pedido'));

resumen('markdown');
