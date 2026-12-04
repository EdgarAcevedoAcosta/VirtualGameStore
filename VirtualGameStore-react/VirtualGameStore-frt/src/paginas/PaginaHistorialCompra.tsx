import { useEffect, useState } from "react";
import type { Compra } from "../Tipos";
import { Cargando } from "../componentes/Cargando";
import { useSesion } from "../sesion/SesionContext";
import { mensajeDeError } from "../servicios/api";
import { traerMisCompras } from "../servicios/compras/GETCompras";

const moneda = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

export default function PaginaHistorialCompra() {
  const { usuario } = useSesion();
  const [compras, setCompras] = useState<Compra[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    if (usuario) {
      traerMisCompras(usuario.idUsuario)
        .then((resultado) => {
          if (vigente) setCompras(resultado);
        })
        .catch((e) => {
          if (vigente) setError(mensajeDeError(e, "No se pudo cargar el historial de compras."));
        })
        .finally(() => {
          if (vigente) setCargando(false);
        });
    }
    return () => {
      vigente = false;
    };
  }, [intento, usuario]);

  if (cargando) return <Cargando />;
  if (error) {
    return (
      <section>
        <h1>Mis compras</h1>
        <p className="aviso aviso--error">{error}</p>
        <button
          className="boton"
          type="button"
          onClick={() => {
            setError(null);
            setCargando(true);
            setIntento((actual) => actual + 1);
          }}
        >
          Reintentar
        </button>
      </section>
    );
  }

  return (
    <section>
      <div className="pagina__encabezado">
        <h1>Mis compras</h1>
        <p className="pagina__bajada">Consulta el estado y el total de tus pedidos.</p>
      </div>
      {compras.length === 0 ? (
        <p className="aviso aviso--info">Todavía no tienes compras.</p>
      ) : (
        <ul className="inscripciones">
          {compras.map((compra) => (
            <li className="inscripcion compra" key={compra.idCompra}>
              <div>
                <div className="inscripcion__clase">Compra #{compra.idCompra}</div>
                <div className="inscripcion__meta">
                  {new Date(compra.fecha).toLocaleString("es-MX")} · {compra.estado}
                </div>
              </div>
              <strong>{moneda.format(compra.total)}</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
