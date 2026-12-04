import type { Carrito } from "../../Tipos";
import { api, type Sobre } from "../api";
import { traerVideojuego } from "../productos/GETProductos";

type CarritoApi = Omit<Carrito, "productosCarrito">;

async function traerCarritoApi(idUsuario: number): Promise<CarritoApi | null> {
  const respuesta = await api.get<Sobre<CarritoApi[]>>("/carritoCompras");
  return (
    respuesta.data.data
      .filter((carrito) => carrito.idUsuario === idUsuario)
      .sort((a, b) => b.idCarrito - a.idCarrito)[0] ?? null
  );
}

async function traerLineas(idCarrito: number) {
  const respuesta = await api.get<Sobre<Carrito["productosCarrito"]>>("/productoCarritos");
  return respuesta.data.data.filter((linea) => linea.idCarrito === idCarrito);
}

async function completarCarrito(carrito: CarritoApi): Promise<Carrito> {
  const lineas = await traerLineas(carrito.idCarrito);
  const productosCarrito = await Promise.all(
    lineas.map(async (linea) => ({
      ...linea,
      producto: await traerVideojuego(linea.idProducto),
    }))
  );
  const total = productosCarrito.reduce(
    (suma, linea) => suma + linea.producto.precio * linea.cantidad,
    0
  );
  return { ...carrito, productosCarrito, total };
}

export async function traerMiCarrito(idUsuario: number): Promise<Carrito> {
  const carrito = await traerCarritoApi(idUsuario);
  return carrito
    ? completarCarrito(carrito)
    : { idCarrito: 0, idUsuario, productosCarrito: [], total: 0 };
}

export async function agregarAlCarrito(
  idUsuario: number,
  idProducto: number,
  cantidad: number
): Promise<void> {
  if (!Number.isInteger(cantidad) || cantidad < 1) {
    throw new Error("La cantidad debe ser un número entero mayor a cero.");
  }
  const producto = await traerVideojuego(idProducto);
  let carrito = await traerCarritoApi(idUsuario);
  if (!carrito) {
    const respuesta = await api.post<Sobre<CarritoApi>>("/carritoCompras", {
      idUsuario,
      total: 0,
    });
    carrito = respuesta.data.data;
  }

  const lineas = await traerLineas(carrito.idCarrito);
  const existente = lineas.find((linea) => linea.idProducto === idProducto);
  const cantidadTotal = (existente?.cantidad ?? 0) + cantidad;
  if (cantidadTotal > producto.stock) {
    throw new Error(`Solo hay ${producto.stock} unidades disponibles.`);
  }
  if (existente?.idProductoCarrito) {
    await api.patch(`/productoCarritos/${existente.idProductoCarrito}`, {
      cantidad: cantidadTotal,
    });
  } else {
    await api.post("/productoCarritos", {
      idCarrito: carrito.idCarrito,
      idProducto,
      cantidad,
    });
  }
  await recalcularTotal(carrito.idCarrito);
}

export async function cambiarCantidad(
  carrito: Carrito,
  idProductoCarrito: number,
  cantidad: number
): Promise<void> {
  const linea = carrito.productosCarrito.find(
    (productoCarrito) => productoCarrito.idProductoCarrito === idProductoCarrito
  );
  if (linea && cantidad > linea.producto.stock) {
    throw new Error(`Solo hay ${linea.producto.stock} unidades disponibles.`);
  }
  if (cantidad <= 0) {
    await quitarDelCarrito(carrito, idProductoCarrito);
    return;
  }
  await api.patch(`/productoCarritos/${idProductoCarrito}`, { cantidad });
  await recalcularTotal(carrito.idCarrito);
}

export async function quitarDelCarrito(
  carrito: Carrito,
  idProductoCarrito: number
): Promise<void> {
  await api.delete(`/productoCarritos/${idProductoCarrito}`);
  await recalcularTotal(carrito.idCarrito);
}

export async function vaciarCarrito(carrito: Carrito): Promise<void> {
  await Promise.all(
    carrito.productosCarrito.map((linea) =>
      api.delete(`/productoCarritos/${linea.idProductoCarrito}`)
    )
  );
  await recalcularTotal(carrito.idCarrito);
}

async function recalcularTotal(idCarrito: number): Promise<void> {
  const lineas = await traerLineas(idCarrito);
  const productos = await Promise.all(
    lineas.map(async (linea) => ({
      linea,
      producto: await traerVideojuego(linea.idProducto),
    }))
  );
  const total = productos.reduce(
    (suma, { linea, producto }) => suma + producto.precio * linea.cantidad,
    0
  );
  await api.patch(`/carritoCompras/${idCarrito}`, { total });
}
