const { performance } = require('perf_hooks');
const { MinHeapEnergetico } = require('./lab08_min_heap');

function generarTareas(cantidad) {
    const tareas = [];
    for (let i = 0; i < cantidad; i++) {
        tareas.push({
            id: `T-${i}`,
            proceso: 'lote_de_computo',
            consumoWh: Math.round(Math.random() * 10000) / 100
        });
    }
    return tareas;
}

// Planificador ingenuo: recorre todo el arreglo para hallar el minimo. O(n)
function extraerMenorConsumoLineal(tareas) {
    let indiceMin = 0;
    for (let i = 1; i < tareas.length; i++) {
        if (tareas[i].consumoWh < tareas[indiceMin].consumoWh) {
            indiceMin = i;
        }
    }
    return tareas.splice(indiceMin, 1)[0];
}

function medirLineal(lote) {
    const tareas = lote.slice(); // copia, para no alterar el lote original
    let comparaciones = 0;
    let energia = 0;
    const t0 = performance.now();
    while (tareas.length > 0) {
        comparaciones += tareas.length - 1;
        energia += extraerMenorConsumoLineal(tareas).consumoWh;
    }
    const t1 = performance.now();
    return { ms: t1 - t0, comparaciones, energia };
}

function medirHeap(lote) {
    const heap = new MinHeapEnergetico();
    let energia = 0;
    const t0 = performance.now();
    for (const tarea of lote) {
        heap.insertar(tarea);
    }
    while (heap.tamano > 0) {
        energia += heap.extraerMinimo().consumoWh;
    }
    const t1 = performance.now();
    return { ms: t1 - t0, comparaciones: heap.comparaciones, energia };
}

const resultados = [];

for (const n of [1000, 5000, 20000]) {
    const lote = generarTareas(n); // mismo lote para ambos metodos
    const lineal = medirLineal(lote);
    const heap = medirHeap(lote);

    resultados.push({
        n: n,
        'Lineal (ms)': Number(lineal.ms.toFixed(2)),
        'Heap (ms)': Number(heap.ms.toFixed(2)),
        'Comp. lineal': lineal.comparaciones,
        'Comp. heap': heap.comparaciones,
        'Mejora (x)': Number((lineal.comparaciones / heap.comparaciones).toFixed(1)),
        'Energia coincide': Math.abs(lineal.energia - heap.energia) < 0.01
    });
}

console.table(resultados);