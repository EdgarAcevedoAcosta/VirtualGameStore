import { Link, useNavigate } from "react-router";
import { useSesion } from "../sesion/SesionContext";
import { useState, type FormEvent } from "react";
import { mensajeDeError } from "../servicios/api";

export default function PaginaRegistro() {
  const { registrar } = useSesion();
  const navegar = useNavigate();
  const [correo, setCorreo] = useState("");
  const [nombre, setNombre] = useState("");
  const [password, setPassword] = useState("");
  const [confirmacionPassword, setConfirmacionPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviarFormulario(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirmacionPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setEnviando(true);
    try {
      await registrar(nombre, correo, password);
      navegar("/productos");
    } catch (error) {
      setError(mensajeDeError(error, "No se pudo crear la cuenta"));
    } finally {
      setEnviando(false);
    }
  }
  return (
    <form className="formulario" onSubmit={enviarFormulario}>
      <h1>Registro</h1>
      {error && <p className="aviso aviso--error">{error}</p>}
      <label className="campo">
        <span className="campo__etiqueta">Nombre</span>
        <input
          className="campo__control"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          maxLength={120}
          autoComplete="name"
          required
        />
      </label>
      <label className="campo">
        <span className="campo__etiqueta">Correo</span>
        <input
          className="campo__control"
          type="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          autoComplete="email"
          required
        />
      </label>
      <label className="campo">
        <span className="campo__etiqueta">Contraseña (8 caracteres o más)</span>
        <input
          className="campo__control"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          autoComplete="new-password"
          required
        />
      </label>
      <label className="campo">
        <span className="campo__etiqueta">Confirmar contraseña</span>
        <input
          className="campo__control"
          type="password"
          value={confirmacionPassword}
          onChange={(e) => setConfirmacionPassword(e.target.value)}
          autoComplete="new-password"
          required
        />
      </label>
      <button className="boton boton--ancho" type="submit" disabled={enviando}>
        {enviando ? "Creando…" : "Crear cuenta"}
      </button>
      <p className="formulario__pie">
        ¿Ya tienes cuenta? <Link to="/entrar">Entra</Link>
      </p>
    </form>
  );
}
