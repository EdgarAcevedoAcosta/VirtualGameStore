import { useRef, useState } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import type { Direccion, Usuario } from "../Tipos";
import { Aviso, Boton, Campo, Cargando, colores, formatearMoneda, Tarjeta, Titulo } from "../componentes/UI";
import { useCompras } from "../hooks/useCompras";
import { useDirecciones } from "../hooks/useDirecciones";
import { mensajeDeError } from "../servicios/api";
import { eliminarDireccion } from "../servicios/direcciones/DELETEDirecciones";
import { traerDireccion } from "../servicios/direcciones/GETDirecciones";
import { actualizarDireccion } from "../servicios/direcciones/PATCHDirecciones";
import { registrarDireccion } from "../servicios/direcciones/POSTDirecciones";

type VistaCuenta = "inicio" | "entrar" | "registro" | "direcciones" | "compras" | "qr";

export function PantallaCuenta({
  usuario,
  cargandoSesion,
  onEntrar,
  onRegistrar,
  onSalir,
  onAprobarQr,
  onSesionIniciada,
}: {
  usuario: Usuario | null;
  cargandoSesion: boolean;
  onEntrar: (correo: string, password: string) => Promise<void>;
  onRegistrar: (nombre: string, correo: string, password: string) => Promise<void>;
  onSalir: () => Promise<void>;
  onAprobarQr: (codigo: string) => Promise<void>;
  onSesionIniciada: () => void;
}) {
  const [vista, setVista] = useState<VistaCuenta>("inicio");
  const [errorSalida, setErrorSalida] = useState<string | null>(null);
  const [qrPendiente, setQrPendiente] = useState(false);

  if (cargandoSesion && !usuario) return <Cargando mensaje="Recuperando tu sesión..." />;
  if (usuario && vista === "qr") {
    return (
      <PantallaEscanerQr
        onVolver={() => setVista("inicio")}
        onAprobarQr={onAprobarQr}
      />
    );
  }
  if (usuario && vista === "direcciones") {
    return <PantallaDirecciones usuario={usuario} onVolver={() => setVista("inicio")} />;
  }
  if (usuario && vista === "compras") {
    return <PantallaCompras usuario={usuario} onVolver={() => setVista("inicio")} />;
  }
  if (usuario) {
    return (
      <ScrollView contentContainerStyle={estilos.contenido}>
        <Titulo titulo={`Hola, ${usuario.nombre}`} descripcion={usuario.correo} />
        {errorSalida && <Aviso mensaje={errorSalida} />}
        <Boton
          texto="Iniciar sesión en navegador por QR"
          onPress={() => setVista("qr")}
        />
        <Boton texto="Mis direcciones" onPress={() => setVista("direcciones")} secundario />
        <Boton texto="Historial de compras" onPress={() => setVista("compras")} secundario />
        <Boton
          texto="Cerrar sesión"
          onPress={() => {
            void onSalir()
              .then(() => setErrorSalida(null))
              .catch((e: unknown) =>
                setErrorSalida(mensajeDeError(e, "No se pudo cerrar la sesión."))
              );
          }}
          secundario
        />
      </ScrollView>
    );
  }
  if (vista === "entrar" || vista === "registro") {
    return (
      <FormularioSesion
        modo={vista}
        onCambiarModo={() => setVista(vista === "entrar" ? "registro" : "entrar")}
        onVolver={() => {
          setVista("inicio");
          setQrPendiente(false);
        }}
        onEntrar={onEntrar}
        onRegistrar={onRegistrar}
        onSesionIniciada={() => {
          setVista(qrPendiente ? "qr" : "inicio");
          setQrPendiente(false);
          onSesionIniciada();
        }}
      />
    );
  }
  return (
    <VistaInicial
      onEntrar={() => setVista("entrar")}
      onRegistrar={() => setVista("registro")}
      onEscanearQr={() => {
        setQrPendiente(true);
        setVista("entrar");
      }}
    />
  );
}

function VistaInicial({
  onEntrar,
  onRegistrar,
  onEscanearQr,
}: {
  onEntrar: () => void;
  onRegistrar: () => void;
  onEscanearQr: () => void;
}) {
  return (
    <ScrollView contentContainerStyle={estilos.contenido}>
      <Titulo titulo="Tu cuenta" descripcion="Inicia sesión para comprar y consultar tus pedidos." />
      <Boton texto="Iniciar sesión" onPress={onEntrar} />
      <Boton texto="Crear cuenta" onPress={onRegistrar} secundario />
      <Boton
        texto="Iniciar sesión en navegador por QR"
        onPress={onEscanearQr}
        secundario
      />
    </ScrollView>
  );
}

function PantallaEscanerQr({
  onVolver,
  onAprobarQr,
}: {
  onVolver: () => void;
  onAprobarQr: (codigo: string) => Promise<void>;
}) {
  const [permiso, pedirPermiso] = useCameraPermissions();
  const [qrLeido, setQrLeido] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [confirmado, setConfirmado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const procesandoRef = useRef(false);

  async function escanear(codigo: string) {
    if (procesandoRef.current) return;
    procesandoRef.current = true;
    setQrLeido(true);
    setProcesando(true);
    setError(null);
    try {
      await onAprobarQr(codigo);
      setConfirmado(true);
    } catch (e) {
      setError(mensajeDeError(e, "No se pudo autorizar este código QR."));
      procesandoRef.current = false;
    } finally {
      setProcesando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={estilos.contenido}>
      <Boton texto="← Volver a cuenta" onPress={onVolver} secundario />
      <Titulo
        titulo="Iniciar sesión en navegador"
        descripcion="Escanea el código QR que aparece en la pantalla de inicio de sesión."
      />
      {confirmado ? (
        <>
          <Aviso mensaje="Listo. El navegador ya puede iniciar sesión con tu cuenta." tipo="exito" />
          <Boton texto="Volver a cuenta" onPress={onVolver} />
        </>
      ) : !permiso ? (
        <Cargando mensaje="Comprobando permiso de cámara..." />
      ) : !permiso.granted ? (
        <>
          <Aviso
            mensaje={
              permiso.canAskAgain
                ? "Necesitamos permiso para usar la cámara y leer el código QR."
                : "El permiso de cámara está desactivado. Habilítalo en la configuración del teléfono."
            }
            tipo="info"
          />
          {permiso.canAskAgain && (
            <Boton
              texto="Permitir cámara"
              onPress={() => {
                void pedirPermiso().catch((e: unknown) =>
                  setError(mensajeDeError(e, "No se pudo solicitar acceso a la cámara."))
                );
              }}
            />
          )}
        </>
      ) : (
        <>
          <View style={estilos.contenedorCamara}>
            <CameraView
              style={estilos.camara}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
              onBarcodeScanned={
                qrLeido ? undefined : ({ data }) => void escanear(data)
              }
            />
          </View>
          {procesando && <Cargando mensaje="Autorizando inicio de sesión..." />}
          {error && <Aviso mensaje={error} />}
          {qrLeido && !procesando && (
            <Boton
              texto="Escanear otro código"
              onPress={() => {
                setError(null);
                setQrLeido(false);
              }}
              secundario
            />
          )}
        </>
      )}
      {error && !permiso?.granted && <Aviso mensaje={error} />}
    </ScrollView>
  );
}

function FormularioSesion({
  modo,
  onCambiarModo,
  onVolver,
  onEntrar,
  onRegistrar,
  onSesionIniciada,
}: {
  modo: "entrar" | "registro";
  onCambiarModo: () => void;
  onVolver: () => void;
  onEntrar: (correo: string, password: string) => Promise<void>;
  onRegistrar: (nombre: string, correo: string, password: string) => Promise<void>;
  onSesionIniciada: () => void;
}) {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [confirmacionPassword, setConfirmacionPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const esRegistro = modo === "registro";

  async function enviar() {
    setError(null);
    if (esRegistro && password !== confirmacionPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setEnviando(true);
    try {
      if (esRegistro) await onRegistrar(nombre.trim(), correo.trim(), password);
      else await onEntrar(correo.trim(), password);
      onSesionIniciada();
    } catch (e) {
      setError(mensajeDeError(e, esRegistro ? "No se pudo crear la cuenta." : "No se pudo iniciar sesión."));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
      <Boton texto="← Volver" onPress={onVolver} secundario />
      <Titulo titulo={esRegistro ? "Crear cuenta" : "Iniciar sesión"} />
      {error && <Aviso mensaje={error} />}
      {esRegistro && (
        <Campo
          etiqueta="Nombre"
          value={nombre}
          onChangeText={setNombre}
          autoCapitalize="words"
          maxLength={120}
          autoComplete="name"
        />
      )}
      <Campo
        etiqueta="Correo"
        value={correo}
        onChangeText={setCorreo}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <Campo
        etiqueta={esRegistro ? "Contraseña (8 caracteres o más)" : "Contraseña"}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete={esRegistro ? "new-password" : "current-password"}
      />
      {esRegistro && (
        <Campo
          etiqueta="Confirmar contraseña"
          value={confirmacionPassword}
          onChangeText={setConfirmacionPassword}
          secureTextEntry
          autoComplete="new-password"
        />
      )}
      <Boton
        texto={esRegistro ? "Crear cuenta" : "Entrar"}
        onPress={() => void enviar()}
        cargando={enviando}
        disabled={
          !correo.trim() ||
          !password ||
          (esRegistro &&
            (!nombre.trim() || password.length < 8 || !confirmacionPassword))
        }
      />
      <Boton
        texto={esRegistro ? "Ya tengo cuenta" : "No tengo cuenta"}
        onPress={onCambiarModo}
        secundario
        disabled={enviando}
      />
    </ScrollView>
  );
}

function PantallaDirecciones({
  usuario,
  onVolver,
}: {
  usuario: Usuario;
  onVolver: () => void;
}) {
  const { direcciones, cargando, error, reintentar } = useDirecciones(usuario.idUsuario);
  const [agregando, setAgregando] = useState(false);
  const [direccionEditando, setDireccionEditando] = useState<Direccion | null>(null);
  const [calle, setCalle] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [pais, setPais] = useState("");
  const [codigoPostal, setCodigoPostal] = useState("");
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [cargandoEdicion, setCargandoEdicion] = useState(false);
  const [eliminando, setEliminando] = useState<number | null>(null);

  async function guardarDireccion() {
    setErrorAccion(null);
    setGuardando(true);
    try {
      if (direccionEditando) {
        await actualizarDireccion(direccionEditando.idDireccion, {
          calle: calle.trim(),
          ciudad: ciudad.trim(),
          codigoPostal: codigoPostal.trim(),
          pais: pais.trim(),
          idUsuario: usuario.idUsuario,
        });
      } else {
        await registrarDireccion(
          calle.trim(),
          ciudad.trim(),
          codigoPostal.trim(),
          pais.trim(),
          usuario.idUsuario
        );
      }
      cancelarEdicion();
      reintentar();
    } catch (e) {
      setErrorAccion(
        mensajeDeError(
          e,
          direccionEditando ? "No se pudo actualizar la dirección." : "No se pudo registrar la dirección."
        )
      );
    } finally {
      setGuardando(false);
    }
  }

  function cancelarEdicion() {
    setAgregando(false);
    setDireccionEditando(null);
    setCalle("");
    setCiudad("");
    setPais("");
    setCodigoPostal("");
  }

  async function editarDireccion(idDireccion: number) {
    setErrorAccion(null);
    setCargandoEdicion(true);
    try {
      const direccion = await traerDireccion(idDireccion);
      if (direccion.idUsuario !== usuario.idUsuario) {
        throw new Error("No se encontró la dirección solicitada.");
      }
      setDireccionEditando(direccion);
      setCalle(direccion.calle);
      setCiudad(direccion.ciudad);
      setPais(direccion.pais);
      setCodigoPostal(direccion.codigoPostal);
      setAgregando(false);
    } catch (e) {
      setErrorAccion(mensajeDeError(e, "No se pudo cargar la dirección."));
    } finally {
      setCargandoEdicion(false);
    }
  }

  function confirmarEliminacion(idDireccion: number) {
    Alert.alert(
      "Eliminar dirección",
      "¿Deseas eliminar esta dirección? Esta acción no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => {
            setErrorAccion(null);
            setEliminando(idDireccion);
            void eliminarDireccion(idDireccion)
              .then((eliminada) => {
                if (!eliminada) throw new Error("La API no confirmó la eliminación de la dirección.");
                if (direccionEditando?.idDireccion === idDireccion) cancelarEdicion();
                reintentar();
              })
              .catch((e: unknown) =>
                setErrorAccion(mensajeDeError(e, "No se pudo eliminar la dirección."))
              )
              .finally(() => setEliminando(null));
          },
        },
      ]
    );
  }

  return (
    <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
      <Boton texto="← Volver a cuenta" onPress={onVolver} secundario />
      <Titulo titulo="Mis direcciones" descripcion="Direcciones guardadas para tus entregas." />
      {error && <Aviso mensaje={error} />}
      {errorAccion && <Aviso mensaje={errorAccion} />}
      {cargandoEdicion && <Cargando mensaje="Cargando dirección..." />}
      {cargando ? (
        <Cargando />
      ) : (
        <>
          {direcciones.length === 0 ? (
            <Aviso mensaje="Todavía no tienes direcciones guardadas." tipo="info" />
          ) : (
            <View style={estilos.lista}>
              {direcciones.map((direccion) => (
                <Tarjeta key={direccion.idDireccion}>
                  <View style={estilos.cuerpoDireccion}>
                    <Text style={estilos.nombre}>{direccion.calle}</Text>
                    <Text style={estilos.descripcion}>
                      {direccion.ciudad}, {direccion.pais} · CP {direccion.codigoPostal}
                    </Text>
                    <View style={estilos.accionesDireccion}>
                      <Boton
                        texto="Editar"
                        onPress={() => void editarDireccion(direccion.idDireccion)}
                        secundario
                        disabled={cargandoEdicion || guardando || eliminando !== null}
                        style={estilos.botonAccionDireccion}
                      />
                      <Boton
                        texto="Eliminar"
                        onPress={() => confirmarEliminacion(direccion.idDireccion)}
                        secundario
                        disabled={cargandoEdicion || guardando || eliminando !== null}
                        cargando={eliminando === direccion.idDireccion}
                        style={estilos.botonAccionDireccion}
                      />
                    </View>
                  </View>
                </Tarjeta>
              ))}
            </View>
          )}
          {error && <Boton texto="Reintentar" onPress={reintentar} secundario />}
        </>
      )}
      {agregando || direccionEditando ? (
        <>
          <Titulo titulo={direccionEditando ? "Editar dirección" : "Agregar dirección"} />
          <Campo etiqueta="Calle y número" value={calle} onChangeText={setCalle} maxLength={120} />
          <Campo etiqueta="Ciudad" value={ciudad} onChangeText={setCiudad} maxLength={120} />
          <Campo etiqueta="País" value={pais} onChangeText={setPais} maxLength={120} />
          <Campo
            etiqueta="Código postal"
            value={codigoPostal}
            onChangeText={setCodigoPostal}
            maxLength={5}
            keyboardType="number-pad"
          />
          <Boton
            texto={direccionEditando ? "Guardar cambios" : "Guardar dirección"}
            onPress={() => void guardarDireccion()}
            cargando={guardando}
            disabled={
              !calle.trim() ||
              !ciudad.trim() ||
              !pais.trim() ||
              !codigoPostal.trim() ||
              cargandoEdicion ||
              eliminando !== null
            }
          />
          <Boton texto="Cancelar" onPress={cancelarEdicion} secundario disabled={guardando} />
        </>
      ) : (
        <Boton
          texto="Agregar dirección"
          onPress={() => {
            setErrorAccion(null);
            setAgregando(true);
          }}
          disabled={cargandoEdicion || guardando || eliminando !== null}
        />
      )}
    </ScrollView>
  );
}

function PantallaCompras({
  usuario,
  onVolver,
}: {
  usuario: Usuario;
  onVolver: () => void;
}) {
  const { compras, cargando, error, reintentar } = useCompras(usuario.idUsuario);
  return (
    <ScrollView contentContainerStyle={estilos.contenido}>
      <Boton texto="← Volver a cuenta" onPress={onVolver} secundario />
      <Titulo titulo="Mis compras" descripcion="Consulta el estado y el total de tus pedidos." />
      {cargando && <Cargando />}
      {error && (
        <>
          <Aviso mensaje={error} />
          <Boton texto="Reintentar" onPress={reintentar} secundario />
        </>
      )}
      {!cargando && !error && compras.length === 0 && (
        <Aviso mensaje="Todavía no tienes compras." tipo="info" />
      )}
      {!cargando && !error && (
        <View style={estilos.lista}>
          {compras.map((compra) => (
            <Tarjeta key={compra.idCompra}>
              <View style={estilos.cuerpoTarjeta}>
                <View style={estilos.compraCabecera}>
                  <View>
                    <Text style={estilos.nombre}>Compra #{compra.idCompra}</Text>
                    <Text style={estilos.descripcion}>
                      {new Date(compra.fecha).toLocaleDateString("es-MX")} · {compra.estado}
                    </Text>
                  </View>
                  <Text style={estilos.total}>{formatearMoneda(compra.total)}</Text>
                </View>
              </View>
            </Tarjeta>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  contenido: { padding: 16, paddingBottom: 28, gap: 14 },
  lista: { gap: 10 },
  cuerpoTarjeta: { padding: 12 },
  cuerpoDireccion: { padding: 12, gap: 8 },
  accionesDireccion: { flexDirection: "row", gap: 8, marginTop: 4 },
  botonAccionDireccion: { flex: 1 },
  nombre: { color: colores.texto, fontSize: 15, fontWeight: "700" },
  descripcion: { color: colores.textoSuave, fontSize: 13, marginTop: 4 },
  total: { color: colores.acento, fontSize: 15, fontWeight: "800" },
  compraCabecera: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  contenedorCamara: {
    width: "100%",
    height: 340,
    overflow: "hidden",
    borderRadius: 16,
    backgroundColor: colores.primario,
  },
  camara: { flex: 1 },
});
