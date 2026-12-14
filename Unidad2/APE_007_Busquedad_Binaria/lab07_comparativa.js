const fs = require('fs');
const { performance } = require('perf_hooks');

const LONG = 64, N = 200000, BLOQUE = 1024 * LONG;      // lectura de 64 KiB = 1024 registros
const IDS = [1, 54321, 123456, 199999];
const indice = JSON.parse(fs.readFileSync('catalogo.dat.idx', 'utf8'));
const fd = fs.openSync('catalogo.dat', 'r');
const bloque = Buffer.alloc(BLOQUE), reg = Buffer.alloc(LONG);
const idDe = (buf, off) => Number(buf.toString('latin1', off, off + 10));

function secuencial(id) {                                // lee bloques de 64 KiB y revisa uno por uno
  let comp = 0, lect = 0;
  for (let leidos = 0; leidos < N;) {
    const cuantos = Math.min(BLOQUE / LONG, N - leidos);
    fs.readSync(fd, bloque, 0, cuantos * LONG, leidos * LONG); lect++;
    for (let j = 0; j < cuantos; j++) { comp++; if (idDe(bloque, j * LONG) === id) return { comp, lect }; }
    leidos += cuantos;
  }
  return { comp, lect };
}

function binariaDirecta(id) {                            // una lectura de 64 B por paso
  let bajo = 0, alto = N - 1, comp = 0, lect = 0;
  while (bajo <= alto) {
    const m = bajo + Math.floor((alto - bajo) / 2);
    fs.readSync(fd, reg, 0, LONG, m * LONG); lect++; comp++;
    const v = idDe(reg, 0);
    if (v === id) return { comp, lect };
    if (v < id) bajo = m + 1; else alto = m - 1;
  }
  return { comp, lect };
}

function indexada(id) {                                  // binaria en el índice + 1 lectura
  let bajo = 0, alto = indice.length - 1, ancla = 0, comp = 0;
  while (bajo <= alto) {
    const m = bajo + Math.floor((alto - bajo) / 2);
    comp++;
    if (indice[m].id <= id) { ancla = m; bajo = m + 1; } else alto = m - 1;
  }
  fs.readSync(fd, reg, 0, LONG, indice[ancla].desplazamiento + (id - indice[ancla].id) * LONG);
  return { comp, lect: 1 };
}

function medir(nombre, f) {
  let comp = 0, lect = 0;
  for (const id of IDS) { const r = f(id); comp += r.comp; lect += r.lect; }
  for (let i = 0; i < 20; i++) for (const id of IDS) f(id);           // calentamiento
  const tiempos = [];
  for (let r = 0; r < 30; r++) {
    const t0 = performance.now();
    for (const id of IDS) f(id);
    tiempos.push(performance.now() - t0);
  }
  tiempos.sort((a, b) => a - b);
  console.log(`${nombre.padEnd(16)} | comp: ${comp} (${(comp / 4).toFixed(1)} c/u) | lecturas: ${lect} | mediana: ${tiempos[15].toFixed(3)} ms`);
}

medir('Secuencial', secuencial);
medir('Binaria directa', binariaDirecta);
medir('Indexada', indexada);
fs.closeSync(fd);
