import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { Cargando } from "../componentes/Cargando";
import { useMiCarrito } from "../hooks/useCarrito";
import { useSesion } from "../sesion/SesionContext";
import { useDirecciones } from "../estado/direcciones";
import { cambiarCantidad, quitarDelCarrito } from "../servicios/carritos/GETCarritos";
import { crearCompra } from "../servicios/compras/GETCompras";
import { mensajeDeError, urlImagen } from "../servicios/api";

const moneda = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

export default function PaginaCarrito() {
  const { usuario } = useSesion();
  const idUsuario = usuario?.idUsuario ?? 0;
  const { carrito, cargando, error: errorCarrito, reintentar } = useMiCarrito(idUsuario);
  const {
    lista: direcciones,
    cargando: cargandoDirecciones,
    error: errorDirecciones,
    cargar: cargarDirecciones,
  } = useDirecciones();
  const [direccionSeleccionada, setDireccionSeleccionada] = useState("");
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [actualizandoCantidad, setActualizandoCantidad] = useState(false);
  const [compraRegistrada, setCompraRegistrada] = useState<number | null>(null);

  useEffect(() => {
    if (idUsuario) void cargarDirecciones(idUsuario);
  }, [cargarDirecciones, idUsuario]);

  async function actualizarCantidad(idLinea: number, cantidad: number) {
    if (!carrito || actualizandoCantidad) return;
    setErrorAccion(null);
    setActualizandoCantidad(true);
    try {
      await cambiarCantidad(carrito, idLinea, cantidad);
      reintentar();
    } catch (e) {
      setErrorAccion(
        e instanceof Error ? e.message : mensajeDeError(e, "No se pudo actualizar la cantidad.")
      );
    } finally {
      setActualizandoCantidad(false);
    }
  }

  async function quitarProducto(idLinea: number) {
    if (!carrito) return;
    setErrorAccion(null);
    try {
      await quitarDelCarrito(carrito, idLinea);
      reintentar();
    } catch (e) {
      setErrorAccion(mensajeDeError(e, "No se pudo quitar el producto del carrito."));
    }
  }

  async function finalizarCompra(evento: FormEvent) {
    evento.preventDefault();
    if (!usuario || !carrito || carrito.productosCarrito.length === 0) return;
    if (carrito.productosCarrito.some((linea) => linea.cantidad > linea.producto.stock)) {
      setErrorAccion("Ajusta las cantidades: uno o más productos superan el inventario disponible.");
      return;
    }
    const idDireccion = Number(direccionSeleccionada);
    if (!Number.isInteger(idDireccion) || idDireccion < 1) {
      setErrorAccion("Selecciona una dirección de entrega.");
      return;
    }
    setErrorAccion(null);
    setProcesando(true);
    try {
      const compra = await crearCompra({
        idUsuario: usuario.idUsuario,
        idDireccion,
        fecha: new Date(),
        total: carrito.total,
        estado: "pendiente",
        idCarrito: carrito.idCarrito,
      });
      setCompraRegistrada(compra.idCompra);
      reintentar();
    } catch (e) {
      setErrorAccion(mensajeDeError(e, "No se pudo completar la compra."));
    } finally {
      setProcesando(false);
    }
  }

  if (cargando) return <Cargando />;
  if (errorCarrito) {
    return (
      <section>
        <h1>Mi carrito</h1>
        <p className="aviso aviso--error">{errorCarrito}</p>
        <button className="boton" type="button" onClick={reintentar}>
          Reintentar
        </button>
      </section>
    );
  }

  return (
    <>
      <section className="pagina__encabezado">
        <h1>Mi carrito</h1>
        <p className="pagina__bajada">Revisa tus productos antes de confirmar la compra.</p>
      </section>
      {compraRegistrada !== null && (
        <p className="aviso aviso--exito">Compra #{compraRegistrada} registrada correctamente.</p>
      )}
      {errorAccion && <p className="aviso aviso--error">{errorAccion}</p>}
      {!carrito || carrito.productosCarrito.length === 0 ? (
        <section className="vacio">
          <h2>Tu carrito está vacío</h2>
          <Link className="boton" to="/productos">
            Explorar videojuegos
          </Link>
        </section>
      ) : (
        <div className="carrito">
          <ul className="carrito__lista">
            {carrito.productosCarrito.map((linea) => (
              <li className="carrito__item" key={linea.idProductoCarrito}>
                <img
                  className="carrito__imagen"
                  src={urlImagen(linea.producto.imagenUrl)}
                  alt={linea.producto.nombre}
                />
                <div className="carrito__info">
                  <Link to={`/productos/${linea.producto.idProducto}`} className="carrito__nombre">
                    {linea.producto.nombre}
                  </Link>
                  <span>{moneda.format(linea.producto.precio)} c/u</span>
                  <span className="carrito__subtotal">
                    Subtotal: {moneda.format(linea.producto.precio * linea.cantidad)}
                  </span>
                </div>
                <div
                  className="carrito__cantidad"
                  aria-label={`Cantidad de ${linea.producto.nombre}`}
                >
                  <button
                    type="button"
                    className="boton boton--secundario carrito__boton-cantidad"
                    aria-label={`Reducir cantidad de ${linea.producto.nombre}`}
                    disabled={
                      linea.cantidad <= 1 ||
                      procesando ||
                      actualizandoCantidad ||
                      compraRegistrada !== null
                    }
                    onClick={() =>
                      void actualizarCantidad(linea.idProductoCarrito, linea.cantidad - 1)
                    }
                  >
                    −
                  </button>
                  <output className="carrito__valor-cantidad" aria-live="polite">
                    {linea.cantidad}
                  </output>
                  <button
                    type="button"
                    className="boton boton--secundario carrito__boton-cantidad"
                    aria-label={`Aumentar cantidad de ${linea.producto.nombre}`}
                    disabled={
                      linea.cantidad >= linea.producto.stock ||
                      procesando ||
                      actualizandoCantidad ||
                      compraRegistrada !== null
                    }
                    onClick={() =>
                      void actualizarCantidad(linea.idProductoCarrito, linea.cantidad + 1)
                    }
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className="boton boton--secundario"
                  disabled={procesando || actualizandoCantidad || compraRegistrada !== null}
                  onClick={() => void quitarProducto(linea.idProductoCarrito)}
                >
                  Quitar
                </button>
              </li>
            ))}
          </ul>

          <form className="carrito__resumen" onSubmit={finalizarCompra}>
            <h2>Total: {moneda.format(carrito.total)}</h2>
            {cargandoDirecciones ? (
              <p>Cargando direcciones...</p>
            ) : errorDirecciones ? (
              <p className="aviso aviso--error">{errorDirecciones}</p>
            ) : direcciones.length === 0 ? (
              <p className="aviso aviso--info">
                Agrega una dirección antes de comprar. <Link to="/registrar-direccion">Agregar dirección</Link>
              </p>
            ) : (
              <>
                <label className="campo">
                  <span className="campo__etiqueta">Dirección de entrega</span>
                  <select
                    className="campo__control"
                    value={direccionSeleccionada}
                    onChange={(evento) => setDireccionSeleccionada(evento.target.value)}
                    required
                  >
                    <option value="">Selecciona una dirección</option>
                    {direcciones.map((direccion) => (
                      <option key={direccion.idDireccion} value={direccion.idDireccion}>
                        {direccion.calle}, {direccion.ciudad}, {direccion.pais} ({direccion.codigoPostal})
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  className="boton"
                  type="submit"
                  disabled={procesando || compraRegistrada !== null || carrito.total <= 0}
                >
                  {procesando ? "Procesando compra..." : "Confirmar compra"}
                </button>
              </>
            )}
          </form>
        </div>
      )}
    </>
  );
}
