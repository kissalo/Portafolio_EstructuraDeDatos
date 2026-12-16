const { ArbolBinarioBusqueda } = require('./lab09_bst');

// Preorden: raiz, izquierda, derecha -> sirve para clonar o serializar el arbol
function preorden(nodo, salida = []) {
  if (nodo === null) return salida;
  salida.push(nodo.clave);
  preorden(nodo.izq, salida);
  preorden(nodo.der, salida);
  return salida;
}

// Inorden: izquierda, raiz, derecha -> devuelve las claves EN ORDEN
function inorden(nodo, salida = []) {
  if (nodo === null) return salida;
  inorden(nodo.izq, salida);
  salida.push(nodo.clave);
  inorden(nodo.der, salida);
  return salida;
}

// Postorden: izquierda, derecha, raiz -> sirve para liberar o evaluar de abajo hacia arriba
function postorden(nodo, salida = []) {
  if (nodo === null) return salida;
  postorden(nodo.izq, salida);
  postorden(nodo.der, salida);
  salida.push(nodo.clave);
  return salida;
}

const arbol = new ArbolBinarioBusqueda();
for (const clave of [50, 30, 70, 20, 40, 60, 80]) {
  arbol.insertar(clave, 'paquete_' + clave);
}

console.log('Preorden :', preorden(arbol.raiz).join(' '));
console.log('Inorden  :', inorden(arbol.raiz).join(' '));
console.log('Postorden:', postorden(arbol.raiz).join(' '));

const claves = inorden(arbol.raiz);
const ordenado = claves.every((v, i) => i === 0 || claves[i - 1] < v);
console.log('El inorden produce la secuencia ordenada:', ordenado);

module.exports = { preorden, inorden, postorden };
