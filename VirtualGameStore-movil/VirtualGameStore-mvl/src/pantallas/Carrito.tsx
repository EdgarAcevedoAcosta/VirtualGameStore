import { useState } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { Carrito, Usuario } from "../Tipos";

import { useDirecciones } from "../hooks/useDirecciones";
import { useMiCarrito } from "../hooks/useCarrito";
import { mensajeDeError, urlImagen } from "../servicios/api";
import {
  cambiarCantidad,
  quitarDelCarrito,
  vaciarCarrito,
} from "../servicios/carritos/GETCarritos";
import { crearCompra } from "../servicios/compras/GETCompras";
import {
  Aviso,
  Boton,
  Cargando,
  colores,
  formatearMoneda,
  Tarjeta,
  Titulo,
} from "../componentes/UI";

export function PantallaCarrito({
  usuario,
  onIniciarSesion,
}: {
  usuario: Usuario | null;
  onIniciarSesion: () => void;
}) {
  if (!usuario) {
    return (
      <View style={estilos.vacio}>
        <Titulo titulo="Mi carrito" descripcion="Inicia sesión para consultar tus productos." />
        <Boton texto="Iniciar sesión" onPress={onIniciarSesion} />
      </View>
    );
  }
  return <CarritoAutenticado usuario={usuario} />;
}

function CarritoAutenticado({ usuario }: { usuario: Usuario }) {
  const { carrito, cargando, error: errorCarrito, reintentar } = useMiCarrito(usuario.idUsuario);
  const {
    direcciones,
    cargando: cargandoDirecciones,
    error: errorDirecciones,
    reintentar: reintentarDirecciones,
  } = useDirecciones(usuario.idUsuario);
  const [direccionId, setDireccionId] = useState<number | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [compraId, setCompraId] = useState<number | null>(null);

  async function actualizarCantidad(carritoActual: Carrito, idLinea: number, cantidad: number) {
    setErrorAccion(null);
    try {
      await cambiarCantidad(carritoActual, idLinea, cantidad);
      reintentar();
    } catch (e) {
      setErrorAccion(
        e instanceof Error ? e.message : mensajeDeError(e, "No se pudo actualizar la cantidad.")
      );
    }
  }

  async function quitarProducto(carritoActual: Carrito, idLinea: number) {
    setErrorAccion(null);
    try {
      await quitarDelCarrito(carritoActual, idLinea);
      reintentar();
    } catch (e) {
      setErrorAccion(mensajeDeError(e, "No se pudo quitar el producto del carrito."));
    }
  }

  async function finalizarCompra() {
    if (!carrito || carrito.productosCarrito.length === 0) return;
    if (carrito.productosCarrito.some((linea) => linea.cantidad > linea.producto.stock)) {
      setErrorAccion(
        "Ajusta las cantidades: uno o más productos superan el inventario disponible."
      );
      return;
    }
    if (!direccionId) {
      setErrorAccion("Selecciona una dirección de entrega.");
      return;
    }
    setErrorAccion(null);
    setProcesando(true);
    try {
      const compra = await crearCompra({
        idUsuario: usuario.idUsuario,
        idDireccion: direccionId,
        fecha: new Date(),
        total: carrito.total,
        estado: "pendiente",
        idCarrito: carrito.idCarrito,
      });
      setCompraId(compra.idCompra);
      try {
        await vaciarCarrito(carrito);
      } catch (e) {
        setErrorAccion(
          `La compra quedó registrada, pero no se pudo vaciar el carrito. No vuelvas a enviar esta compra. ${mensajeDeError(e, "Error al limpiar el carrito.")}`
        );
        return;
      }
      reintentar();
    } catch (e) {
      setErrorAccion(mensajeDeError(e, "No se pudo completar la compra."));
    } finally {
      setProcesando(false);
    }
  }

  if (cargando) return <Cargando />;
  if (errorCarrito) {
    return (
      <ScrollView contentContainerStyle={estilos.contenido}>
        <Titulo titulo="Mi carrito" />
        <Aviso mensaje={errorCarrito} />

        <Boton texto="Reintentar" onPress={reintentar} secundario />
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={estilos.contenido}>
      <Titulo
        titulo="Mi carrito"
        descripcion="Revisa tus productos antes de confirmar la compra."
      />
      {compraId !== null && (
        <Aviso mensaje={`Compra #${compraId} registrada correctamente.`} tipo="exito" />
      )}
      {errorAccion && <Aviso mensaje={errorAccion} />}
      {!carrito || carrito.productosCarrito.length === 0 ? (
        <View style={estilos.vacio}>
          <Text style={estilos.textoVacio}>Tu carrito está vacío</Text>
          <Text style={estilos.descripcion}>
            Explora la tienda y agrega tus videojuegos favoritos.
          </Text>
        </View>
      ) : (
        <>
          <View style={estilos.listaProductos}>
            {carrito.productosCarrito.map((linea) => (
              <Tarjeta key={linea.idProductoCarrito}>
                <View style={estilos.linea}>
                  <Image
                    source={{ uri: urlImagen(linea.producto.imagenUrl) }}
                    style={estilos.imagen}
                  />
                  <View style={estilos.detalleLinea}>
                    <Text style={estilos.nombre} numberOfLines={2}>
                      {linea.producto.nombre}
                    </Text>
                    <Text style={estilos.descripcion}>
                      {formatearMoneda(linea.producto.precio)} c/u
                    </Text>
                    <Text style={estilos.subtotal}>
                      Subtotal: {formatearMoneda(linea.producto.precio * linea.cantidad)}
                    </Text>
                    <View style={estilos.cantidad}>
                      <Pressable
                        accessibilityRole="button"
                        disabled={procesando || compraId !== null}
                        onPress={() => {
                          if (linea.cantidad === 1) {
                            Alert.alert("Quitar videojuego", "¿Quieres quitarlo del carrito?", [
                              { text: "Cancelar", style: "cancel" },
                              {
                                text: "Quitar",
                                style: "destructive",
                                onPress: () =>
                                  void quitarProducto(carrito, linea.idProductoCarrito),
                              },
                            ]);
                          } else {
                            void actualizarCantidad(
                              carrito,
                              linea.idProductoCarrito,
                              linea.cantidad - 1
                            );
                          }
                        }}
                        style={estilos.controlCantidad}>
                        <Text style={estilos.textoControl}>−</Text>
                      </Pressable>
                      <Text style={estilos.numeroCantidad}>{linea.cantidad}</Text>
                      <Pressable
                        accessibilityRole="button"
                        disabled={procesando || compraId !== null}
                        onPress={() =>
                          void actualizarCantidad(
                            carrito,
                            linea.idProductoCarrito,
                            linea.cantidad + 1
                          )
                        }
                        style={estilos.controlCantidad}>
                        <Text style={estilos.textoControl}>+</Text>
                      </Pressable>
                    </View>
                    <Boton
                      texto="Quitar"
                      secundario
                      disabled={procesando || compraId !== null}
                      onPress={() => void quitarProducto(carrito, linea.idProductoCarrito)}
                    />
                  </View>
                </View>
              </Tarjeta>
            ))}
          </View>
          <Text style={estilos.total}>Total: {formatearMoneda(carrito.total)}</Text>
          {cargandoDirecciones ? (
            <Cargando mensaje="Cargando direcciones..." />
          ) : errorDirecciones ? (
            <View style={estilos.bloqueAviso}>
              <Aviso mensaje={errorDirecciones} />
              <Boton texto="Reintentar direcciones" onPress={reintentarDirecciones} secundario />
            </View>
          ) : direcciones.length === 0 ? (
            <Aviso
              mensaje="Agrega una dirección desde Cuenta > Mis direcciones antes de comprar."
              tipo="info"
            />
          ) : (
            <View style={estilos.listaDirecciones}>
              <Text style={estilos.nombre}>Dirección de entrega</Text>
              {direcciones.map((direccion) => (
                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ checked: direccionId === direccion.idDireccion }}
                  key={direccion.idDireccion}
                  onPress={() => setDireccionId(direccion.idDireccion)}
                  style={[
                    estilos.direccion,
                    direccionId === direccion.idDireccion && estilos.direccionSeleccionada,
                  ]}>
                  <Text style={estilos.nombre}>{direccion.calle}</Text>
                  <Text style={estilos.descripcion}>
                    {direccion.ciudad}, {direccion.pais} · CP {direccion.codigoPostal}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
          <Boton
            texto="Confirmar compra"
            onPress={() => void finalizarCompra()}
            disabled={!carrito.total || !direcciones.length || compraId !== null}
            cargando={procesando}
          />
        </>
      )}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  contenido: { padding: 16, paddingBottom: 28, gap: 14 },
  vacio: { flex: 1, justifyContent: "center", padding: 24, gap: 10 },
  textoVacio: { color: colores.texto, fontSize: 19, fontWeight: "700", textAlign: "center" },
  listaProductos: { gap: 10 },
  linea: { flexDirection: "row", padding: 10, gap: 12 },
  imagen: { width: 96, height: 128, borderRadius: 9, backgroundColor: "#e8edf1" },
  detalleLinea: { flex: 1, gap: 7 },
  nombre: { color: colores.texto, fontSize: 14, fontWeight: "700" },
  descripcion: { color: colores.textoSuave, fontSize: 12 },
  subtotal: { color: colores.acento, fontSize: 13, fontWeight: "700" },
  cantidad: { flexDirection: "row", alignItems: "center", gap: 13 },
  controlCantidad: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colores.borde,
    backgroundColor: "#fff",
  },
  textoControl: { color: colores.acento, fontSize: 19, fontWeight: "700" },
  numeroCantidad: { color: colores.texto, fontWeight: "700" },
  total: { color: colores.texto, fontSize: 19, fontWeight: "800", textAlign: "right" },
  listaDirecciones: { gap: 8 },
  direccion: {
    padding: 12,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 10,
    backgroundColor: "#fff",
    gap: 4,
  },
  direccionSeleccionada: { borderColor: colores.acento, backgroundColor: colores.acentoClaro },
  bloqueAviso: { gap: 8 },
});
