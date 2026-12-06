import { Link, NavLink } from "react-router";
import { useSesion } from "../sesion/SesionContext";

function claseEnlace({ isActive }: { isActive: boolean }) {
  return isActive ? "barra__enlace barra__enlace--activo" : "barra__enlace";
}

export function Encabezado() {
  const { usuario, salir } = useSesion();
  return (
    <header className="barra">
      <div className="barra__interior">
        <Link to="/productos" className="barra__marca">
          Virtual Game Store
        </Link>
        <nav aria-label="Navegación principal">
          <ul className="barra__enlaces">
            <li>
              <NavLink to="/productos" className={claseEnlace}>
                Productos
              </NavLink>
            </li>
            <li>
              <NavLink to="/categorias" className={claseEnlace}>
                Categorías
              </NavLink>
            </li>
            {usuario && (
              <>
                <li>
                  <NavLink to="/carrito" className={claseEnlace}>
                    Mi carrito
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/mis-direcciones" className={claseEnlace}>
                    Direcciones
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/mis-compras" className={claseEnlace}>
                    Mis compras
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </nav>
        <div className="barra__sesion">
          {usuario ? (
            <>
              <span className="barra__usuario">Hola, {usuario.nombre}</span>
              <button className="boton boton--secundario boton--chico" onClick={salir}>
                Salir
              </button>
            </>
          ) : (
            <>
              <Link to="/entrar" className="barra__enlace">
                Entrar
              </Link>
              <Link to="/registro" className="boton boton--chico">
                Crear cuenta
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
