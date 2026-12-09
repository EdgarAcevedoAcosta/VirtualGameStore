import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import type { Direccion } from "../Tipos";
import { Cargando } from "../componentes/Cargando";
import { mensajeDeError } from "../servicios/api";
import { traerDireccion } from "../servicios/direcciones/GETDirecciones";
import { actualizarDireccion } from "../servicios/direcciones/PATCHDirecciones";
import { registrarDireccion } from "../servicios/direcciones/POSTDirecciones";
import { useSesion } from "../sesion/SesionContext";

export default function PaginaRegistrarDireccion() {
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const { id } = useParams();
  const { usuario } = useSesion();
  const editando = id !== undefined;
  const idDireccion = Number(id);
  const idInvalido = editando && (!Number.isSafeInteger(idDireccion) || idDireccion < 1);
  const desde =
    (ubicacion.state as { desde?: string } | null)?.desde ?? "/mis-direcciones";
  const [calle, setCalle] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [pais, setPais] = useState("");
  const [codigoPostal, setCodigoPostal] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [cargaDireccion, setCargaDireccion] = useState<{
    id: number;
    direccion?: Direccion;
    error?: string;
  } | null>(null);
  const direccion = cargaDireccion?.id === idDireccion ? cargaDireccion.direccion ?? null : null;
  const errorCarga =
    idInvalido
      ? "La dirección solicitada no es válida."
      : cargaDireccion?.id === idDireccion
        ? cargaDireccion.error
        : null;
  const errorFormulario = error ?? errorCarga;
  const cargandoDireccion = editando && !idInvalido && cargaDireccion?.id !== idDireccion;

  useEffect(() => {
    if (!editando || idInvalido || !usuario) return;

    let vigente = true;
    traerDireccion(idDireccion)
      .then((resultado) => {
        if (!vigente) return;
        if (resultado.idUsuario !== usuario.idUsuario) {
          setCargaDireccion({ id: idDireccion, error: "No se encontró la dirección solicitada." });
          return;
        }
        setCalle(resultado.calle);
        setCiudad(resultado.ciudad);
        setPais(resultado.pais);
        setCodigoPostal(resultado.codigoPostal);
        setCargaDireccion({ id: idDireccion, direccion: resultado });
      })
      .catch((e: unknown) => {
        if (vigente) {
          setCargaDireccion({
            id: idDireccion,
            error: mensajeDeError(e, "No se pudo cargar la dirección."),
          });
        }
      });

    return () => {
      vigente = false;
    };
  }, [editando, idDireccion, idInvalido, usuario]);

  async function enviarFormulario(evento: FormEvent) {
    evento.preventDefault();
    if (!usuario) {
      setError("Inicia sesión para registrar una dirección.");
      return;
    }
    setError(null);
    setEnviando(true);
    try {
      if (editando) {
        if (!direccion) {
          setError("No se pudo validar la dirección para editar.");
          return;
        }
        await actualizarDireccion(direccion.idDireccion, {
          calle: calle.trim(),
          ciudad: ciudad.trim(),
          codigoPostal: codigoPostal.trim(),
          pais: pais.trim(),
          idUsuario: usuario.idUsuario,
        });
      } else {
        await registrarDireccion(calle.trim(), ciudad.trim(), codigoPostal.trim(), pais.trim(), usuario.idUsuario);
      }
      navegar(desde);
    } catch (e) {
      setError(mensajeDeError(e, editando ? "No se pudo actualizar la dirección." : "No se pudo registrar la dirección."));
    } finally {
      setEnviando(false);
    }
  }

  if (cargandoDireccion || (editando && !usuario)) return <Cargando />;

  return (
    <form className="formulario" onSubmit={enviarFormulario}>
      <h1>{editando ? "Editar dirección" : "Agregar dirección"}</h1>
      {errorFormulario && <p className="aviso aviso--error">{errorFormulario}</p>}
      <label className="campo">
        <span className="campo__etiqueta">Calle y número</span>
        <input
          className="campo__control"
          type="text"
          value={calle}
          maxLength={120}
          onChange={(evento) => setCalle(evento.target.value)}
          required
        />
      </label>
      <label className="campo">
        <span className="campo__etiqueta">Ciudad</span>
        <input
          className="campo__control"
          type="text"
          value={ciudad}
          maxLength={120}
          onChange={(evento) => setCiudad(evento.target.value)}
          required
        />
      </label>
      <label className="campo">
        <span className="campo__etiqueta">País</span>
        <input
          className="campo__control"
          type="text"
          value={pais}
          maxLength={120}
          onChange={(evento) => setPais(evento.target.value)}
          required
        />
      </label>
      <label className="campo">
        <span className="campo__etiqueta">Código postal</span>
        <input
          className="campo__control"
          type="text"
          value={codigoPostal}
          maxLength={5}
          onChange={(evento) => setCodigoPostal(evento.target.value)}
          required
        />
      </label>
      <button
        className="boton boton--ancho"
        type="submit"
        disabled={enviando || (editando && (!direccion || idInvalido))}
      >
        {enviando ? "Guardando..." : editando ? "Guardar cambios" : "Guardar dirección"}
      </button>
      <p className="formulario__pie">
        <Link to="/mis-direcciones">Volver a mis direcciones</Link>
      </p>
    </form>
  );
}
