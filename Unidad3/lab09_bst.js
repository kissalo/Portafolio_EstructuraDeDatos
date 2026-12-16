// Invariante del BST: toda clave del subarbol izquierdo es MENOR que la del nodo,
// y toda clave del subarbol derecho es MAYOR. Se sostiene en cada insercion.
class NodoBST {
  constructor(clave, dato) {
    this.clave = clave;
    this.dato = dato;
    this.izq = null;
    this.der = null;
  }
}

class ArbolBinarioBusqueda {
  constructor() {
    this.raiz = null;
    this.comparaciones = 0;
  }

  insertar(clave, dato) {
    this.raiz = this._insertar(this.raiz, clave, dato);
  }

  // Recursiva: devuelve el subarbol ya modificado, y el padre lo reengancha.
  _insertar(nodo, clave, dato) {
    if (nodo === null) return new NodoBST(clave, dato);
    this.comparaciones++;
    if (clave < nodo.clave) nodo.izq = this._insertar(nodo.izq, clave, dato);
    else if (clave > nodo.clave) nodo.der = this._insertar(nodo.der, clave, dato);
    else nodo.dato = dato; // clave repetida: se actualiza
    return nodo;
  }

  // Busqueda iterativa: desciende descartando un subarbol en cada paso.
  buscar(clave) {
    let nodo = this.raiz, pasos = 0;
    while (nodo !== null) {
      pasos++;
      if (clave === nodo.clave) return { dato: nodo.dato, pasos };
      nodo = (clave < nodo.clave) ? nodo.izq : nodo.der;
    }
    return { dato: null, pasos };
  }

  altura(nodo = this.raiz) {
    if (nodo === null) return 0;
    return 1 + Math.max(this.altura(nodo.izq), this.altura(nodo.der));
  }
}

module.exports = { NodoBST, ArbolBinarioBusqueda };
