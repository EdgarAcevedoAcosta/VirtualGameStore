import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import type { Producto } from "../Tipos";
import { urlImagen } from "../servicios/api";
import { Image } from "react-native";

export const colores = {
  primario: "#102536",
  acento: "#087e8b",
  acentoClaro: "#e5f4f4",
  fondo: "#f4f7fa",
  texto: "#182b3a",
  textoSuave: "#667887",
  borde: "#dce5eb",
  error: "#a52828",
  errorClaro: "#fff0f0",
  exito: "#176343",
  exitoClaro: "#e8f7ef",
  blanco: "#ffffff",
};

export function Titulo({
  titulo,
  descripcion,
}: {
  titulo: string;
  descripcion?: string;
}) {
  return (
    <View style={estilos.bloqueTitulo}>
      <Text style={estilos.titulo}>{titulo}</Text>
      {descripcion ? <Text style={estilos.descripcion}>{descripcion}</Text> : null}
    </View>
  );
}

export function Boton({
  texto,
  onPress,
  secundario = false,
  disabled = false,
  cargando = false,
  style,
}: {
  texto: string;
  onPress: () => void;
  secundario?: boolean;
  disabled?: boolean;
  cargando?: boolean;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || cargando}
      onPress={onPress}
      style={({ pressed }) => [
        estilos.boton,
        secundario && estilos.botonSecundario,
        (disabled || cargando) && estilos.botonDeshabilitado,
        pressed && estilos.botonPresionado,
        style,
      ]}
    >
      {cargando ? (
        <ActivityIndicator color={secundario ? colores.acento : colores.blanco} />
      ) : (
        <Text style={[estilos.textoBoton, secundario && estilos.textoBotonSecundario]}>
          {texto}
        </Text>
      )}
    </Pressable>
  );
}

export function Campo({
  etiqueta,
  style,
  ...props
}: TextInputProps & { etiqueta: string }) {
  return (
    <View style={estilos.campo}>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      <TextInput
        placeholderTextColor="#8a9aa6"
        style={[estilos.entrada, style]}
        {...props}
      />
    </View>
  );
}

export function Aviso({
  mensaje,
  tipo = "error",
}: {
  mensaje: string;
  tipo?: "error" | "info" | "exito";
}) {
  return (
    <View
      accessibilityRole="alert"
      style={[
        estilos.aviso,
        tipo === "error" && estilos.avisoError,
        tipo === "info" && estilos.avisoInfo,
        tipo === "exito" && estilos.avisoExito,
      ]}
    >
      <Text style={estilos.textoAviso}>{mensaje}</Text>
    </View>
  );
}

export function Cargando({ mensaje = "Cargando..." }: { mensaje?: string }) {
  return (
    <View style={estilos.cargando}>
      <ActivityIndicator size="large" color={colores.acento} />
      <Text style={estilos.descripcion}>{mensaje}</Text>
    </View>
  );
}

export function EtiquetaPulsable({
  texto,
  activo,
  onPress,
}: {
  texto: string;
  activo: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[estilos.etiquetaPulsable, activo && estilos.etiquetaActiva]}
    >
      <Text style={[estilos.textoEtiqueta, activo && estilos.textoEtiquetaActivo]}>{texto}</Text>
    </Pressable>
  );
}

export function Tarjeta({
  children,
  onPress,
}: {
  children: ReactNode;
  onPress?: () => void;
}) {
  if (!onPress) return <View style={estilos.tarjeta}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [estilos.tarjeta, pressed && estilos.botonPresionado]}
    >
      {children}
    </Pressable>
  );
}

export function TarjetaProducto({
  producto,
  onPress,
}: {
  producto: Producto;
  onPress: () => void;
}) {
  return (
    <Tarjeta onPress={onPress}>
      {producto.imagenUrl ? (
        <Image source={{ uri: urlImagen(producto.imagenUrl) }} style={estilos.imagenProducto} />
      ) : (
        <View style={[estilos.imagenProducto, estilos.imagenVacia]}>
          <Text style={estilos.descripcion}>Sin imagen</Text>
        </View>
      )}
      <View style={estilos.infoProducto}>
        <Text numberOfLines={2} style={estilos.nombreProducto}>
          {producto.nombre}
        </Text>
        <Text style={estilos.precio}>{formatearMoneda(producto.precio)}</Text>
        <Text style={estilos.descripcion}>
          {producto.stock > 0 ? `${producto.stock} disponibles` : "Agotado"}
        </Text>
      </View>
    </Tarjeta>
  );
}

export function formatearMoneda(cantidad: number): string {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(cantidad);
}

export function ListaHorizontal({ children }: { children: ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.listaHorizontal}>
      {children}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  bloqueTitulo: { gap: 5, marginBottom: 16 },
  titulo: { color: colores.texto, fontSize: 23, fontWeight: "800" },
  descripcion: { color: colores.textoSuave, fontSize: 13, lineHeight: 19 },
  boton: {
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: colores.acento,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  botonSecundario: { backgroundColor: colores.blanco, borderWidth: 1, borderColor: colores.acento },
  botonDeshabilitado: { opacity: 0.55 },
  botonPresionado: { opacity: 0.75 },
  textoBoton: { color: colores.blanco, fontWeight: "700", fontSize: 14, textAlign: "center" },
  textoBotonSecundario: { color: colores.acento },
  campo: { gap: 7, marginBottom: 14 },
  etiqueta: { color: colores.texto, fontSize: 13, fontWeight: "700" },
  entrada: {
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colores.borde,
    backgroundColor: colores.blanco,
    color: colores.texto,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  aviso: { marginHorizontal: 16, marginTop: 10, padding: 12, borderRadius: 10 },
  avisoError: { backgroundColor: colores.errorClaro },
  avisoInfo: { backgroundColor: colores.acentoClaro },
  avisoExito: { backgroundColor: colores.exitoClaro },
  textoAviso: { color: colores.texto, fontSize: 13, lineHeight: 19 },
  cargando: { flex: 1, minHeight: 150, alignItems: "center", justifyContent: "center", gap: 12 },
  etiquetaPulsable: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 20,
    backgroundColor: colores.blanco,
  },
  etiquetaActiva: { backgroundColor: colores.acentoClaro, borderColor: colores.acento },
  textoEtiqueta: { color: colores.textoSuave, fontSize: 12, fontWeight: "600" },
  textoEtiquetaActivo: { color: colores.acento },
  tarjeta: {
    overflow: "hidden",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colores.borde,
    backgroundColor: colores.blanco,
  },
  imagenProducto: { width: "100%", height: 170, backgroundColor: "#e8edf1" },
  imagenVacia: { alignItems: "center", justifyContent: "center" },
  infoProducto: { padding: 12, gap: 5 },
  nombreProducto: { color: colores.texto, fontSize: 15, fontWeight: "700", minHeight: 36 },
  precio: { color: colores.acento, fontSize: 16, fontWeight: "800" },
  listaHorizontal: { gap: 8, paddingRight: 4, paddingVertical: 2 },
});
