import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { mensajeDeError } from "../servicios/api";
import { registrarDireccion } from "../servicios/direcciones/POSTDirecciones";
import { useSesion } from "../sesion/SesionContext";

export default function PaginaRegistrarDireccion() {
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const { usuario } = useSesion();
  const desde =
    (ubicacion.state as { desde?: string } | null)?.desde ?? "/mis-direcciones";
  const [calle, setCalle] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [pais, setPais] = useState("");
  const [codigoPostal, setCodigoPostal] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviarFormulario(evento: FormEvent) {
    evento.preventDefault();
    if (!usuario) {
      setError("Inicia sesión para registrar una dirección.");
      return;
    }
    setError(null);
    setEnviando(true);
    try {
      await registrarDireccion(calle.trim(), ciudad.trim(), codigoPostal.trim(), pais.trim(), usuario.idUsuario);
      navegar(desde);
    } catch (e) {
      setError(mensajeDeError(e, "No se pudo registrar la dirección."));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="formulario" onSubmit={enviarFormulario}>
      <h1>Agregar dirección</h1>
      {error && <p className="aviso aviso--error">{error}</p>}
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
      <button className="boton boton--ancho" type="submit" disabled={enviando}>
        {enviando ? "Guardando..." : "Guardar dirección"}
      </button>
      <p className="formulario__pie">
        <Link to="/mis-direcciones">Volver a mis direcciones</Link>
      </p>
    </form>
  );
}
