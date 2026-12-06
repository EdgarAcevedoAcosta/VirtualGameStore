import { Link, useSearchParams } from "react-router";
import { Cargando } from "../componentes/Cargando";
import { MensajeError } from "../componentes/MensajeError";
import { useCategorias } from "../hooks/useCategorias";
import { useProductos } from "../hooks/useProductos";
import { urlImagen } from "../servicios/api";

const moneda = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

export default function PaginaMenu() {
  const { productos, cargando, error, reintentar } = useProductos();
  const {
    categorias,
    cargando: cargandoCategorias,
    error: errorCategorias,
    reintentar: reintentarCategorias,
  } = useCategorias();
  const [parametros, setParametros] = useSearchParams();
  const busqueda = parametros.get("buscar") ?? "";
  const categoriaSeleccionada = parametros.get("categoria") ?? "";
  const productosFiltrados = productos.filter((producto) => {
    const coincideNombre = producto.nombre
      .toLocaleLowerCase()
      .includes(busqueda.trim().toLocaleLowerCase());
    const coincideCategoria =
      !categoriaSeleccionada ||
      producto.categorias?.some(
        (categoria) => String(categoria.idCategoria) === categoriaSeleccionada
      );
    return coincideNombre && coincideCategoria;
  });

  function actualizarParametro(clave: string, valor: string) {
    const siguientes = new URLSearchParams(parametros);
    if (valor) siguientes.set(clave, valor);
    else siguientes.delete(clave);
    setParametros(siguientes);
  }

  return (
    <>
      <section className="pagina__encabezado">
        <h1>Videojuegos</h1>
        <p className="pagina__bajada">Encuentra tu próximo juego favorito.</p>
      </section>
      <div className="catalogo__filtros">
        <label className="campo catalogo__busqueda">
          <span className="campo__etiqueta">Buscar por nombre</span>
          <input
            className="campo__control"
            type="search"
            placeholder="Ej. aventura, carreras..."
            value={busqueda}
            onChange={(evento) => actualizarParametro("buscar", evento.target.value)}
          />
        </label>
        <label className="campo catalogo__categoria">
          <span className="campo__etiqueta">Categoría</span>
          <select
            className="campo__control"
            disabled={cargandoCategorias}
            value={categoriaSeleccionada}
            onChange={(evento) => actualizarParametro("categoria", evento.target.value)}
          >
            <option value="">Todas las categorías</option>
            {categorias.map((categoria) => (
              <option key={categoria.idCategoria} value={categoria.idCategoria}>
                {categoria.nombre}
              </option>
            ))}
          </select>
        </label>
      </div>
      {cargando && <Cargando />}
      {error && <MensajeError mensaje={error} onReintentar={reintentar} />}
      {errorCategorias && (
        <MensajeError mensaje={errorCategorias} onReintentar={reintentarCategorias} />
      )}
      {!cargando && !error && (
        productosFiltrados.length === 0 ? (
          <p className="aviso aviso--info">No encontramos productos con esos filtros.</p>
        ) : (
          <div className="rejilla">
            {productosFiltrados.map((producto) => (
              <Link
                key={producto.idProducto}
                to={`/productos/${producto.idProducto}`}
                className="tarjeta-clase"
              >
                <img
                  className="tarjeta-clase__imagen"
                  src={urlImagen(producto.imagenUrl)}
                  alt={producto.nombre}
                />
                <div className="tarjeta-clase__cuerpo">
                  <span className="tarjeta-clase__titulo">{producto.nombre}</span>
                  <span className="tarjeta-clase__meta">
                    {moneda.format(producto.precio)} · {producto.stock} disponibles
                  </span>
                  <div className="catalogo__etiquetas">
                    {producto.categorias?.map((categoria) => (
                      <span className="etiqueta etiqueta--fuerza" key={categoria.idCategoria}>
                        {categoria.nombre}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )
      )}
    </>
  );
}
