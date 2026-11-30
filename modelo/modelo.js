/** MODELO · ALUMNADO · SOLO EDITAR ESTE ARCHIVO
 * Trabaja los TODO en orden. NO borres los export ni cambies los nombres.
 * Cuando una prueba falle, lee qué esperaba antes de pedir ayuda.
 */
import { crearFormateadorMoneda, redondear } from "../utils/numeros.js";

// PASO 1 · Configuración y validaciones
export const CONFIG = Object.freeze({ iva: 0.21, descuentoMaximo: 0.9, locale: "es-ES", moneda: "EUR" });
export const formatearMoneda = crearFormateadorMoneda(CONFIG.locale, CONFIG.moneda);
const PATRON_SKU = /^[A-Z]{3}-\d{4}$/;
export class ErrorValidacion extends Error {
  constructor(campo, mensaje) {
    super(mensaje);
    this.name = "ErrorValidacion";
    this.campo = campo;
  }
}
function exigirTexto(campo, valor, longitudMinima = 2) {
  if (typeof valor !== 'string' || valor.trim().length < longitudMinima) {
    throw new ErrorValidacion(campo, `${campo} necesita una longitud minima de ${longitudMinima} caracteres.`);
  }
}

function exigirNumeroNoNegativo(campo, valor) {
  if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0) {
    throw new ErrorValidacion(campo, `${campo} debe ser un número >= 0.`);
  }
}


function exigirEnteroPositivo(campo, valor) {
  if (!Number.isInteger(valor) || valor <= 0) {
    throw new ErrorValidacion(campo, `${campo} debe ser entero y mayor que 0.`);
  }
}

function exigirEnteroNoNegativo(campo, valor) {
  if (!Number.isInteger(valor) || valor < 0) {
    throw new ErrorValidacion(campo, `${campo} debe ser un entero positivo.`);
  }
}



// PASO 2 · Producto
export class Producto {
  #sku; #nombre; #precio; #stock;
  constructor({ sku, nombre, precio, stock = 0 }) {
    if (typeof sku !== 'string' || PATRON_SKU.test(sku) === false) {
      throw new ErrorValidacion('sku', "El formato del SKU no es válido.");
    }
    exigirEnteroNoNegativo('stock', stock);
    this.#sku = sku;
    this.nombre = nombre;
    this.precio = precio;
    this.#stock = stock;
  }
  get sku() { return this.#sku; }
  get nombre() { return this.#nombre; }
  set nombre(valor) {
    // TODO 2D: validar con exigirTexto y guardar valor.trim().
    exigirTexto('nombre', valor);
    this.#nombre = valor.trim();
  }
  get precio() { return this.#precio; }
  set precio(valor) {
    // TODO 2E: validar ANTES de guardar.
    exigirNumeroNoNegativo('precio', valor);
    this.#precio = valor;
  }
  get stock() { return this.#stock; }
  hayStock(cantidad = 1) {
    // TODO 2F: devolver booleano comparando cantidad y #stock.
    exigirEnteroPositivo('cantidad', cantidad);
    return this.#stock >= cantidad;
  }
  reponer(cantidad) {
    // TODO 2G: validar entero positivo y aumentar #stock.
    exigirEnteroPositivo('cantidad', cantidad);
    return this.#stock += cantidad;
  }
  retirar(cantidad) {
    // TODO 2H: validar; si no hay stock, ErrorValidacion('stock', mensaje); si hay, restar.
    exigirEnteroPositivo('cantidad', cantidad);
    if (!this.hayStock(cantidad)) {
      throw new ErrorValidacion('stock', `No hay suficiente stock.`);
    }
    return this.#stock -= cantidad;
  }
  precioConIVA() {
    // TODO 2I: redondear(precio * (1 + CONFIG.iva)).
    return redondear(this.precio * (1 + CONFIG.iva));
  }
  resumen() {
    // TODO 2J: devolver texto con nombre, sku y formatearMoneda(this.precioConIVA()).
    return `${this.nombre} - ${this.sku} - ${formatearMoneda(this.precioConIVA())}`;
  }
  toJSON() {
    // TODO 2K: devolver objeto literal con sku, nombre, precio y stock.
    return {
      sku: this.sku,
      nombre: this.nombre,
      precio: this.precio,
      stock: this.stock
    };
  }
}

// PASO 3 · Herencia
export class ProductoRebajado extends Producto {
  #descuento;
  constructor(datos) {
    super(datos);
    // TODO 3A: validar descuento > 0 y <= CONFIG.descuentoMaximo, finito; guardar #descuento.
    const { descuento } = datos;

    if (typeof descuento !== 'number' || !Number.isFinite(descuento) || descuento <= 0 || descuento > CONFIG.descuentoMaximo) {
      throw new ErrorValidacion('descuento', `Descuento no válido.`)
    }

    this.#descuento = descuento;
  }
  get descuento() { return this.#descuento; }
  precioConIVA() {
    // TODO 3B: redondear(super.precioConIVA() * (1 - this.#descuento)).
    return redondear(super.precioConIVA() * (1 - this.#descuento));
  }
  resumen() {
    // TODO 3C: ampliar super.resumen() con [-15 %] (según descuento).
    return `${super.resumen()} [-${Math.round(this.#descuento * 100)} %]`;
  }
  toJSON() {
    // TODO 3D: devolver {...super.toJSON(), descuento: this.#descuento}.
    return {...super.toJSON(), descuento: this.#descuento};
  }
}

// PASO 4 · Carrito
export class Carrito {
  #lineas = [];
  #buscarLinea(sku) {
    // TODO 4A: find sobre #lineas, comparando producto.sku.
    return this.#lineas.find((linea) => linea.producto.sku === sku);
  }
  agregar(producto, cantidad = 1) {
    // TODO 4B: validar instanceof Producto y cantidad positiva.
    if (!(producto instanceof Producto)) {
      throw new ErrorValidacion('producto', 'El elemento debe ser una instancia de Producto.');
    }
    exigirEnteroPositivo('cantidad', cantidad);
    // TODO 4C: sumar cantidad existente, comprobar stock TOTAL, actualizar o push.
    const lineaExistente = this.#buscarLinea(producto.sku);
    const cantidadTotal = (lineaExistente ? lineaExistente.cantidad : 0) + cantidad;
    if (!producto.hayStock(cantidadTotal)) {
      throw new ErrorValidacion('stock', `Stock insuficiente para ${producto.sku}.`);
    }

    if (lineaExistente) {
      lineaExistente.cantidad = cantidadTotal;
    } else {
      this.#lineas.push({ producto, cantidad });
    }
  }
  quitar(sku) {
    // TODO 4D: findIndex y splice; si no existe, ErrorValidacion('sku', mensaje).
    // Busca el índice (posición) de la línea con ese SKU; devuelve -1 si no existe.
    const indice = this.#lineas.findIndex((linea) => linea.producto.sku === sku);
    if (indice === -1) {
      throw new ErrorValidacion('sku', `No existe ningún producto con SKU ${sku} en el carrito.`);
    }
    // Elimina 1 elemento en la posición `indice` modificando #lineas.
    this.#lineas.splice(indice, 1);
  }
  vaciar() {
    // TODO 4E: dejar #lineas vacío.
    this.#lineas = [];
  }
  get lineas() {
    // TODO 4F: copia del array Y de cada registro {producto, cantidad}.
    return this.#lineas.map((linea) => ({
      producto: linea.producto,
      cantidad: linea.cantidad
    }));
  }
  get unidades() {
    // TODO 4G: reduce sumando cantidades.
    return this.#lineas.reduce((acumulado, linea) => acumulado + linea.cantidad, 0);
  }
  get total() {
    // TODO 4H: reduce con producto.precioConIVA() * cantidad y redondear.
    const suma = this.#lineas.reduce((acumulado, linea) => acumulado + linea.producto.precioConIVA() * linea.cantidad, 0);
    return redondear(suma);
  }
  resumen() {
    // TODO 4I: si vacío '(carrito vacío)'; si no, líneas y TOTAL.
    if (this.#lineas.length === 0) {
      return '(carrito vacío)';
    }

    const detalleLineas = this.#lineas.map((linea) => {
      const subtotalLinea = redondear(linea.producto.precioConIVA() * linea.cantidad);
      return `${linea.producto.resumen()} x${linea.cantidad} = ${formatearMoneda(subtotalLinea)}`;
    });

    return `${detalleLineas.join('\n')}\nTOTAL: ${formatearMoneda(this.total)}`;
  }
  confirmarCompra() {
    // TODO 4J: si vacío, error; PASADA 1 comprobar todas las líneas.
    if (this.#lineas.length === 0) {
      throw new ErrorValidacion('carrito', 'No se puede confirmar una compra con el carrito vacío.');
    }

    for (const linea of this.#lineas) {
      if (!linea.producto.hayStock(linea.cantidad)) {
        throw new ErrorValidacion('stock', `Stock insuficiente para ${linea.producto.sku}.`);
      }
    }
    // TODO 4K: guardar {unidades,total}; PASADA 2 retirar; vaciar y devolver resumen.
    const resumenCompra = {
      unidades: this.unidades,
      total: this.total
    };

    for (const linea of this.#lineas) {
      linea.producto.retirar(linea.cantidad);
    }

    this.vaciar();
    return resumenCompra;
  }
}

// PASO 5 · Datos API
export function crearProducto(registroApi) {
  // TODO 5A: validar que sea objeto no null.
  if (typeof registroApi !== 'object' || registroApi === null || Array.isArray(registroApi)) {
    throw new ErrorValidacion('registroApi', 'El registro de la API debe ser un objeto válido.');
  }
  // TODO 5B: mapear name->nombre, price->precio, discount->descuento.
  const datosNormalizados = {
    sku: registroApi.sku,
    nombre: registroApi.name,
    precio: registroApi.price,
    stock: registroApi.stock,
    descuento: registroApi.discount
  };
  // TODO 5C: devolver Producto o ProductoRebajado según exista discount.
  if (registroApi.discount !== undefined && registroApi.discount !== null) {
    return new ProductoRebajado(datosNormalizados);
  }

  return new Producto(datosNormalizados);
}
export function construirCatalogo(registrosApi) {
  const validos = [];
  const rechazados = [];
  const skusVistos = new Set();
  // TODO 5D: recorrer con forEach((registro, indice) => {...}).
  registrosApi.forEach((registro, indice) => {
  // TODO 5E: try/catch DENTRO; crearProducto, detectar duplicados, guardar válido.
  try {
      const producto = crearProducto(registro);
      if (skusVistos.has(producto.sku)) {
        rechazados.push({
          indice,
          sku: producto.sku,
          motivo: `SKU duplicado: ${producto.sku}`
        });
        return;
      }
      skusVistos.add(producto.sku);
      validos.push(producto);
    } catch (error) {
  // TODO 5F: si ErrorValidacion, push {indice, sku, motivo}; si otro error, throw error.
      if (error instanceof ErrorValidacion) {
        const skuDetectado = typeof registro === 'object' && registro !== null ? registro.sku ?? null : null;
        rechazados.push({
          indice,
          sku: skuDetectado,
          motivo: error.message
        });
      } else {
        throw error;
      }
    }
  });
  return { validos, rechazados };
}
