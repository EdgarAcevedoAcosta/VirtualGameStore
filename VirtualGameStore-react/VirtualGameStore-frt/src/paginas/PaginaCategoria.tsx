import { Link } from "react-router";
import { Cargando } from "../componentes/Cargando";
import { MensajeError } from "../componentes/MensajeError";
import { useCategorias } from "../hooks/useCategorias";

export default function PaginaCategorias() {
  const { categorias, cargando, error, reintentar } = useCategorias();
  return (
    <>
      <section className="pagina__encabezado">
        <h1>Catálogo de categorías</h1>
        <p className="pagina__bajada">Elige una categoría para explorar sus videojuegos.</p>
      </section>
      {cargando && <Cargando />}
      {error && <MensajeError mensaje={error} onReintentar={reintentar} />}
      {!cargando && !error && (
        categorias.length === 0 ? (
          <p className="aviso aviso--info">Todavía no hay categorías disponibles.</p>
        ) : (
          <div className="rejilla">
            {categorias.map((categoria) => (
              <Link
                key={categoria.idCategoria}
                to={`/productos?categoria=${categoria.idCategoria}`}
                className="tarjeta-clase tarjeta-categoria"
              >
                <div className="tarjeta-clase__cuerpo">
                  <span className="tarjeta-clase__titulo">{categoria.nombre}</span>
                  <span className="tarjeta-clase__meta">Ver productos de esta categoría</span>
                </div>
              </Link>
            ))}
          </div>
        )
      )}
    </>
  );
}
