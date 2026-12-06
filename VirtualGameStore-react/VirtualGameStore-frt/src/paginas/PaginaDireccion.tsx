import { useEffect } from "react";
import { Link } from "react-router";
import { Cargando } from "../componentes/Cargando";
import { MensajeError } from "../componentes/MensajeError";
import { useDirecciones } from "../estado/direcciones";
import { useSesion } from "../sesion/SesionContext";

export default function PaginaDirecciones() {
  const { usuario } = useSesion();
  const { lista: direcciones, cargando, error, cargar } = useDirecciones();

  useEffect(() => {
    if (usuario) void cargar(usuario.idUsuario);
  }, [cargar, usuario]);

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
      <section className="pagina__encabezado">
        <h1>Mis direcciones</h1>
        <p className="pagina__bajada">
          {direcciones.length === 0
            ? "Todavía no tienes direcciones guardadas."
            : `Tienes ${direcciones.length} dirección${direcciones.length === 1 ? "" : "es"}.`}
        </p>
        <Link className="boton" to="/registrar-direccion">
          Agregar dirección
        </Link>
      </section>
      {direcciones.length > 0 && (
        <ul className="direcciones">
          {direcciones.map((direccion) => (
            <li className="direccion" key={direccion.idDireccion}>
              <strong>{direccion.calle}</strong>
              <span>
                {direccion.ciudad}, {direccion.pais} · CP {direccion.codigoPostal}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
