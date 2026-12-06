import { useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import type { Usuario } from "../Tipos";
import { Aviso, Boton, Cargando, colores, formatearMoneda, Titulo } from "../componentes/UI";
import { useProducto } from "../hooks/useProducto";
import { mensajeDeError, urlImagen } from "../servicios/api";
import { agregarAlCarrito } from "../servicios/carritos/GETCarritos";

export function PantallaProducto({
  id,
  usuario,
  onVolver,
  onRequerirSesion,
  onIrAlCarrito,
}: {
  id: number;
  usuario: Usuario | null;
  onVolver: () => void;
  onRequerirSesion: () => void;
  onIrAlCarrito: () => void;
}) {
  const { producto, cargando, error, reintentar } = useProducto(id);
  const [cantidad, setCantidad] = useState(1);
  const [errorCarrito, setErrorCarrito] = useState<string | null>(null);
  const [agregando, setAgregando] = useState(false);
  const [agregado, setAgregado] = useState(false);

  async function agregar() {
    if (!usuario) {
      onRequerirSesion();
      return;
    }
    if (!producto || cantidad < 1 || cantidad > producto.stock) return;
    setErrorCarrito(null);
    setAgregado(false);
    setAgregando(true);
    try {
      await agregarAlCarrito(usuario.idUsuario, producto.idProducto, cantidad);
      setAgregado(true);
    } catch (e) {
      setErrorCarrito(
        e instanceof Error
          ? e.message
          : mensajeDeError(e, "No se pudo agregar el producto al carrito.")
      );
    } finally {
      setAgregando(false);
    }
  }

  if (cargando) return <Cargando />;
  if (error || !producto) {
    return (
      <ScrollView contentContainerStyle={estilos.contenido}>
        <Boton texto="← Volver a la tienda" onPress={onVolver} secundario />
        <Aviso mensaje={error ?? "No se encontró el videojuego."} />
        <Boton texto="Reintentar" onPress={reintentar} />
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={estilos.contenido}>
      <Boton texto="← Volver a la tienda" onPress={onVolver} secundario />
      {producto.imagenUrl ? (
        <Image source={{ uri: urlImagen(producto.imagenUrl) }} style={estilos.imagen} />
      ) : null}
      <Titulo titulo={producto.nombre} descripcion={producto.descripcion} />
      <Text style={estilos.precio}>{formatearMoneda(producto.precio)}</Text>
      <Text style={estilos.disponible}>
        {producto.stock > 0 ? `${producto.stock} disponibles` : "Agotado"}
      </Text>
      {producto.categorias?.length > 0 && (
        <View style={estilos.categorias}>
          {producto.categorias.map((categoria) => (
            <Text key={categoria.idCategoria} style={estilos.categoria}>
              {categoria.nombre}
            </Text>
          ))}
        </View>
      )}
      {errorCarrito && <Aviso mensaje={errorCarrito} />}
      {agregado && (
        <View style={estilos.mensajeAgregado}>
          <Aviso mensaje="Se agregó al carrito." tipo="exito" />
          <Boton texto="Ir al carrito" onPress={onIrAlCarrito} />
        </View>
      )}
      <View style={estilos.acciones}>
        <View style={estilos.cantidad}>
          <Boton
            texto="−"
            secundario
            disabled={cantidad <= 1 || producto.stock < 1}
            onPress={() => setCantidad((actual) => Math.max(1, actual - 1))}
            style={estilos.botonCantidad}
          />
          <Text style={estilos.textoCantidad}>{cantidad}</Text>
          <Boton
            texto="+"
            secundario
            disabled={cantidad >= producto.stock}
            onPress={() => setCantidad((actual) => Math.min(producto.stock, actual + 1))}
            style={estilos.botonCantidad}
          />
        </View>
        <Boton
          texto="Agregar al carrito"
          onPress={() => void agregar()}
          disabled={producto.stock < 1}
          cargando={agregando}
        />
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  contenido: { padding: 16, paddingBottom: 28, gap: 14 },
  imagen: { width: "100%", height: 250, borderRadius: 14, backgroundColor: "#e8edf1" },
  precio: { color: colores.acento, fontSize: 24, fontWeight: "800" },
  disponible: { color: colores.textoSuave, fontSize: 14 },
  categorias: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  categoria: {
    color: colores.acento,
    backgroundColor: colores.acentoClaro,
    borderRadius: 18,
    overflow: "hidden",
    paddingHorizontal: 12,
    paddingVertical: 7,
    fontSize: 12,
    fontWeight: "600",
  },
  acciones: { gap: 12, marginTop: 6 },
  cantidad: { flexDirection: "row", alignItems: "center", gap: 16 },
  textoCantidad: { minWidth: 24, textAlign: "center", color: colores.texto, fontWeight: "700" },
  botonCantidad: { width: 48, minHeight: 42, paddingHorizontal: 6 },
  mensajeAgregado: { gap: 8 },
});
