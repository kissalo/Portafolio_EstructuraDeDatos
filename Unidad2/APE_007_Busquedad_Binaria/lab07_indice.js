const fs = require('fs');

const LONGITUD_REGISTRO = 64;   // bytes por registro, longitud fija
const INTERVALO_INDICE  = 100;  // un ancla cada 100 registros: indice disperso

function formatearRegistro(id, destino, pesoKg) {
    const linea = String(id).padStart(10, '0') + '|' +
                  destino.padEnd(30, ' ')      + '|' +
                  pesoKg.toFixed(2).padStart(10, ' ');
    return Buffer.from(linea.padEnd(LONGITUD_REGISTRO - 1, ' ') + '\n', 'utf8');
}

function construirCatalogo(ruta, cantidad) {
    const fd = fs.openSync(ruta, 'w');
    const indiceDisperso = [];
    for (let i = 0; i < cantidad; i++) {
        const id = i + 1;
        // El ancla guarda la clave y el byte exacto donde empieza ese registro
        if (i % INTERVALO_INDICE === 0) {
            indiceDisperso.push({ id: id, desplazamiento: i * LONGITUD_REGISTRO });
        }
        fs.writeSync(fd, formatearRegistro(id, 'ruta_' + (i % 500), (i % 950) + 0.5));
    }
    fs.closeSync(fd);
    fs.writeFileSync(ruta + '.idx', JSON.stringify(indiceDisperso));
    return indiceDisperso.length;
}

const anclas = construirCatalogo('catalogo.dat', 200000);
console.log(`Catalogo escrito: 200000 registros de ${LONGITUD_REGISTRO} bytes.`);
console.log(`Anclas en el indice disperso: ${anclas} (1 de cada ${INTERVALO_INDICE}).`);

