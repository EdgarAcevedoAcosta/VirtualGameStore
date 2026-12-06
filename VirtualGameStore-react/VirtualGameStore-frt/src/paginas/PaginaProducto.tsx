import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { Cargando } from "../componentes/Cargando";
import { MensajeError } from "../componentes/MensajeError";
import { useProducto } from "../hooks/useProducto";
import { useSesion } from "../sesion/SesionContext";
import { agregarAlCarrito } from "../servicios/carritos/GETCarritos";
import { mensajeDeError, urlImagen } from "../servicios/api";

const moneda = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

export default function PaginaProducto() {
  const { id } = useParams();
  const idProducto = Number(id);
  const { producto, cargando, error, reintentar } = useProducto(idProducto);
  const { usuario } = useSesion();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [cantidad, setCantidad] = useState(1);
  const [errorCarrito, setErrorCarrito] = useState<string | null>(null);
  const [agregando, setAgregando] = useState(false);
  const [agregado, setAgregado] = useState(false);

  async function agregar() {
    if (!usuario) {
      navegar("/entrar", { state: { desde: ubicacion.pathname } });
      return;
    }
    if (!producto || cantidad < 1 || cantidad > producto.stock) return;
    setErrorCarrito(null);
    setAgregado(false);
    setAgregando(true);
    try {
      await agregarAlCarrito(usuario.idUsuario, producto.idProducto, cantidad);
      setAgregado(true);
    } catch (e) {
      setErrorCarrito(
        e instanceof Error
          ? e.message
          : mensajeDeError(e, "No se pudo agregar el producto al carrito.")
      );
    } finally {
      setAgregando(false);
    }
  }

  if (!Number.isInteger(idProducto) || idProducto < 1) {
    return (
      <section className="vacio">
        <h1>Producto no encontrado</h1>
        <p className="pagina__bajada">El identificador del producto no es válido.</p>
        <Link className="boton" to="/productos">
          Volver al catálogo
        </Link>
      </section>
    );
  }
  if (cargando) return <Cargando />;
  if (error) return <MensajeError mensaje={error} onReintentar={reintentar} />;
  if (!producto) return <MensajeError mensaje="No se encontró el producto." onReintentar={reintentar} />;

  return (
    <>
      <Link to="/productos" className="detalle__volver">
        ← Todos los videojuegos
      </Link>
      <article className="detalle">
        <img className="detalle__imagen" src={urlImagen(producto.imagenUrl)} alt={producto.nombre} />
        <div className="detalle__datos">
          <h1>{producto.nombre}</h1>
          <p className="pagina__bajada">{producto.descripcion}</p>
          <p className="producto__precio">{moneda.format(producto.precio)}</p>
          <p className="pagina__bajada">
            {producto.stock > 0 ? `${producto.stock} disponibles` : "Agotado"}
          </p>
          {producto.categorias?.length > 0 && (
            <div className="catalogo__etiquetas" aria-label="Categorías">
              {producto.categorias.map((categoria) => (
                <Link
                  className="etiqueta etiqueta--fuerza"
                  key={categoria.idCategoria}
                  to={`/productos?categoria=${categoria.idCategoria}`}
                >
                  {categoria.nombre}
                </Link>
              ))}
            </div>
          )}
          {errorCarrito && <p className="aviso aviso--error">{errorCarrito}</p>}
          {agregado && (
            <p className="aviso aviso--exito">
              Se agregó al carrito. <Link to="/carrito">Ir al carrito</Link>
            </p>
          )}
          <div className="producto__acciones">
            <label className="campo">
              <span className="campo__etiqueta">Cantidad</span>
              <input
                className="campo__control"
                type="number"
                min={1}
                max={producto.stock}
                value={cantidad}
                onChange={(evento) => setCantidad(Number(evento.target.value))}
                disabled={producto.stock < 1}
              />
            </label>
            <button
              className="boton"
              type="button"
              disabled={agregando || producto.stock < 1 || cantidad < 1 || cantidad > producto.stock}
              onClick={agregar}
            >
              {agregando ? "Agregando..." : "Agregar al carrito"}
            </button>
          </div>
        </div>
      </article>
    </>
  );
}
