import { useRef } from "react";
import { Link } from "react-router";
import { useSesion } from "../sesion/SesionContext";

export function Encabezado() {
  const { usuario, salir } = useSesion();
  const menuUsuario = useRef<HTMLDetailsElement>(null);

  function cerrarMenuUsuario() {
    if (menuUsuario.current) menuUsuario.current.open = false;
  }

  return (
    <header className="barra">
      <div className="barra__interior">
        <Link to="/productos" className="barra__marca">
          Virtual Game Store
        </Link>
        <div className="barra__sesion">
          {usuario ? (
            <>
              <Link
                to="/carrito"
                className="barra__carrito"
                aria-label="Mi carrito"
                title="Mi carrito"
              >
                <img src="/shoping.ico" alt="" />
              </Link>
              <details className="barra__menu-usuario" ref={menuUsuario}>
                <summary className="barra__usuario" aria-label={`Opciones de ${usuario.nombre}`}>
                  <span>
                    Hola, <strong>{usuario.nombre}</strong>
                  </span>
                  <span className="barra__indicador" aria-hidden="true">
                    ▾
                  </span>
                </summary>
                <div className="barra__opciones-usuario">
                  <Link to="/mis-direcciones" onClick={cerrarMenuUsuario}>
                    Direcciones
                  </Link>
                  <Link to="/mis-compras" onClick={cerrarMenuUsuario}>
                    Mis compras
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      cerrarMenuUsuario();
                      salir();
                    }}
                  >
                    Salir
                  </button>
                </div>
              </details>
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
