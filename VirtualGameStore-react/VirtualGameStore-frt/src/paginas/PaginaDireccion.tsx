import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Cargando } from "../componentes/Cargando";
import { MensajeError } from "../componentes/MensajeError";
import { useDirecciones } from "../estado/direcciones";
import { mensajeDeError } from "../servicios/api";
import { eliminarDireccion } from "../servicios/direcciones/DELETEDirecciones";
import { useSesion } from "../sesion/SesionContext";

export default function PaginaDirecciones() {
  const { usuario } = useSesion();
  const { lista: direcciones, cargando, error, cargar, quitar } = useDirecciones();
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [eliminando, setEliminando] = useState<number | null>(null);

  useEffect(() => {
    if (usuario) void cargar(usuario.idUsuario);
  }, [cargar, usuario]);

  async function eliminar(idDireccion: number) {
    if (!usuario || !window.confirm("¿Deseas eliminar esta dirección? Esta acción no se puede deshacer.")) {
      return;
    }

    setErrorAccion(null);
    setEliminando(idDireccion);
    try {
      const eliminada = await eliminarDireccion(idDireccion);
      if (!eliminada) throw new Error("La API no confirmó la eliminación de la dirección.");
      quitar(idDireccion);
    } catch (e) {
      setErrorAccion(mensajeDeError(e, "No se pudo eliminar la dirección."));
    } finally {
      setEliminando(null);
    }
  }

  if (cargando) return <Cargando />;
  if (error) {
    return (
      <MensajeError
        mensaje={error}
        onReintentar={() => {
          if (usuario) void cargar(usuario.idUsuario);
        }}
      />
    );
  }

  return (
    <>
      <section className="pagina__encabezado pagina__encabezado--direcciones">
        <div>
          <h1>Mis direcciones</h1>
          <p className="pagina__bajada">
            {direcciones.length === 0
              ? "Todavía no tienes direcciones guardadas."
              : `Tienes ${direcciones.length} dirección${direcciones.length === 1 ? "" : "es"}.`}
          </p>
        </div>
        <Link className="boton" to="/registrar-direccion">
          Agregar dirección
        </Link>
      </section>
      {direcciones.length > 0 && (
        <ul className="direcciones">
          {direcciones.map((direccion) => (
            <li className="direccion" key={direccion.idDireccion}>
              <div className="direccion__datos">
                <strong>{direccion.calle}</strong>
                <span>
                  {direccion.ciudad}, {direccion.pais} · CP {direccion.codigoPostal}
                </span>
              </div>
              <div className="direccion__acciones">
                <Link
                  className="direccion__accion"
                  to={`/mis-direcciones/${direccion.idDireccion}/editar`}
                  aria-label={`Editar dirección de ${direccion.calle}`}
                  title="Editar dirección"
                >
                  <img src="/edit.ico" alt="" aria-hidden="true" />
                </Link>
                <button
                  className="direccion__accion"
                  type="button"
                  onClick={() => void eliminar(direccion.idDireccion)}
                  disabled={eliminando !== null}
                  aria-label={`Eliminar dirección de ${direccion.calle}`}
                  title="Eliminar dirección"
                >
                  <img src="/trash.ico" alt="" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {errorAccion && <p className="aviso aviso--error">{errorAccion}</p>}
    </>
  );
}
