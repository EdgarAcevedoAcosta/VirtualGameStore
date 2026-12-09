import { Link, useLocation, useNavigate } from "react-router";
import { useSesion } from "../sesion/SesionContext";
import { useEffect, useState, type FormEvent } from "react";
import { mensajeDeError } from "../servicios/api";
import { consultarSesionQr, iniciarSesionConQr } from "../servicios/sesion";
import { QRCodeSVG } from "qrcode.react";

export default function PaginaLogin() {
  const { entrar, entrarConSesion } = useSesion();
  const navegar = useNavigate();
  const desde = (useLocation().state as { desde?: string } | null)?.desde ?? "/productos";
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [modoQr, setModoQr] = useState(false);
  const [intentoQr, setIntentoQr] = useState(0);
  const [codigoQr, setCodigoQr] = useState<string | null>(null);
  const [estadoQr, setEstadoQr] = useState("Preparando código QR...");

  useEffect(() => {
    if (!modoQr) return;
    let vigente = true;
    let espera: ReturnType<typeof setTimeout> | undefined;

    async function esperarAutorizacion() {
      try {
        const solicitud = await iniciarSesionConQr();
        if (!vigente) return;
        setCodigoQr(solicitud.codigo);
        setEstadoQr("Abre la cuenta en tu teléfono y escanea este código. Caduca en 2 minutos.");

        while (vigente) {
          const resultado = await consultarSesionQr(solicitud.codigo);
          if (!vigente) return;
          if (resultado.estado === "autorizado") {
            entrarConSesion({
              token: resultado.sesion.access_token,
              usuario: resultado.sesion.usuario,
            });
            navegar(desde);
            return;
          }
          if (resultado.estado === "expirado") {
            setEstadoQr("El código expiró. Genera uno nuevo para volver a intentarlo.");
            return;
          }
          await new Promise<void>((resolver) => {
            espera = setTimeout(resolver, 1500);
          });
        }
      } catch (e) {
        if (vigente) setError(mensajeDeError(e, "No se pudo iniciar el acceso por QR."));
      }
    }

    void esperarAutorizacion();

    return () => {
      vigente = false;
      if (espera) clearTimeout(espera);
    };
  }, [desde, entrarConSesion, intentoQr, modoQr, navegar]);

  async function enviarFormulario(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      await entrar(correo, password);
      navegar(desde);
    } catch (error) {
      setError(mensajeDeError(error, "No se pudo Iniciar Sesion"));
    } finally {
      setEnviando(false);
    }
  }
  return (
    <>
      {modoQr ? (
        <section className="formulario">
          <h1>Iniciar sesión con el teléfono</h1>
          {error && <p className="aviso aviso--error">{error}</p>}
          {codigoQr && (
            <div className="codigo-qr" aria-label="Código QR de inicio de sesión">
              <QRCodeSVG value={codigoQr} size={220} level="M" />
            </div>
          )}
          <p className="formulario__pie">{estadoQr}</p>
          {estadoQr.startsWith("El código expiró") && (
            <button
              className="boton boton--ancho"
              type="button"
              onClick={() => {
                setError(null);
                setCodigoQr(null);
                setEstadoQr("Preparando código QR...");
                setIntentoQr((actual) => actual + 1);
              }}
            >
              Generar otro código
            </button>
          )}
          <button
            className="boton boton--ancho"
            type="button"
            onClick={() => setModoQr(false)}
          >
            Volver al inicio con contraseña
          </button>
        </section>
      ) : (
      <form className="formulario" onSubmit={enviarFormulario}>
        <h1>Entrar</h1>
        {error && <p className="aviso aviso--error">{error}</p>}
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
          <span className="campo__etiqueta">Contraseña</span>
          <input
            className="campo__control"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        <button className="boton boton--ancho" type="submit" disabled={enviando}>
          {enviando ? "Entrando..." : "Iniciar Sesion"}
        </button>
        <button
          className="boton boton--ancho"
          type="button"
          onClick={() => {
            setError(null);
            setCodigoQr(null);
            setEstadoQr("Preparando código QR...");
            setModoQr(true);
          }}
        >
          Iniciar sesión con el teléfono
        </button>
        <p className="formulario__pie">
          ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
        </p>
      </form>
      )}
    </>
  );
}
