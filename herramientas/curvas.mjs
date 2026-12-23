// Convierte las curvas del SVG en puntos, para que src/js/motion/curvas-de-nivel.js las mueva como olas.
// Se usa solo si cambia el dibujo: node herramientas/curvas.mjs
import { readFile, writeFile } from 'node:fs/promises';

const svg = await readFile('src/assets/iconos/curvas-de-nivel.svg', 'utf8');
const curvas = [...svg.matchAll(/<path[^>]*>/g)].map(([trazo]) => {
  const puntos = [];
  let x = 0;
  let y = 0;
  for (const [, letra, numeros] of trazo.match(/ d="([^"]*)"/)[1].matchAll(/([A-Z])([^A-Z]*)/g)) {
    const n = (numeros.match(/-?[\d.]+/g) || []).map(Number);
    if (letra === 'Z') continue;
    if (!'MLHVC'.includes(letra)) throw new Error(`Comando sin soporte: ${letra}`);
    const paso = { M: 2, L: 2, H: 1, V: 1, C: 6 }[letra];
    for (let i = 0; i < n.length; i += paso) {
      if (letra === 'H') x = n[i];
      else if (letra === 'V') y = n[i];
      else [x, y] = n.slice(i + paso - 2, i + paso);
      puntos.push(Math.round(x * 10) / 10, Math.round(y * 10) / 10);
    }
  }
  const relleno = trazo.includes('fill="#');
  return { relleno, opacidad: Number(trazo.match(/ opacity="([^"]*)"/)?.[1] ?? 1), puntos };
});
const lineas = curvas.map((c) => `  { relleno: ${c.relleno}, opacidad: ${c.opacidad}, puntos: [${c.puntos}] },`);
await writeFile(
  'src/js/motion/curvas-de-nivel-datos.js',
  `// Generado por herramientas/curvas.mjs. No editar a mano\nexport const CURVAS = [\n${lineas.join('\n')}\n];\n`,
);
