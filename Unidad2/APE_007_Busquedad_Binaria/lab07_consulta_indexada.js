const fs = require('fs');
const { performance } = require('perf_hooks');

const LONGITUD_REGISTRO = 64;
const INTERVALO_INDICE  = 100;
const indice = JSON.parse(fs.readFileSync('catalogo.dat.idx', 'utf8'));

let comparaciones = 0;

// Busqueda binaria sobre el indice: devuelve el ancla anterior o igual a la clave.
function anclaPrevia(id) {
    let bajo = 0, alto = indice.length - 1, resultado = 0;
    while (bajo <= alto) {
        comparaciones++;
        const medio = bajo + Math.floor((alto - bajo) / 2);
        if (indice[medio].id <= id) { resultado = medio; bajo = medio + 1; }
        else { alto = medio - 1; }
    }
    return indice[resultado];
}

function consultar(fd, id) {
    const ancla = anclaPrevia(id);
    const salto = id - ancla.id;              // registros a avanzar desde el ancla
    if (salto < 0 || salto >= INTERVALO_INDICE) return null;
    const posicion = ancla.desplazamiento + salto * LONGITUD_REGISTRO;
    const buffer = Buffer.alloc(LONGITUD_REGISTRO);
    // UN solo acceso dirigido a disco, en lugar de recorrer el archivo
    fs.readSync(fd, buffer, 0, LONGITUD_REGISTRO, posicion);
    return buffer.toString('utf8').trim();
}

const consultas = [1, 54321, 123456, 199999];
const fd = fs.openSync('catalogo.dat', 'r');
const t0 = performance.now();
for (const id of consultas) {
    console.log(`id ${id} -> ${consultar(fd, id)}`);
}
const t1 = performance.now();
fs.closeSync(fd);

console.log(`${consultas.length} consultas en ${(t1 - t0).toFixed(3)} ms, con 1 lectura de disco cada una.`);
console.log(`Comparaciones sobre el indice: ${comparaciones} en total (${(comparaciones / consultas.length).toFixed(1)} por consulta).`);
