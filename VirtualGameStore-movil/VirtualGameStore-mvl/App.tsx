import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { PantallaCarrito } from "./src/pantallas/Carrito";
import { PantallaCuenta } from "./src/pantallas/Cuenta";
import { PantallaInicio } from "./src/pantallas/Inicio";
import { PantallaProducto } from "./src/pantallas/Producto";
import { Aviso, colores } from "./src/componentes/UI";
import { useSesion } from "./src/hooks/useSesion";

type Pantalla = "tienda" | "categorias" | "carrito" | "cuenta" | "producto";

function App() {
  const [pantalla, setPantalla] = useState<Pantalla>("tienda");
  const [productoId, setProductoId] = useState<number | null>(null);
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
  const [volverTrasEntrar, setVolverTrasEntrar] = useState<Pantalla>("cuenta");
  const { usuario, cargando, errorSesion, entrar, registrar, salir } = useSesion();

  function solicitarSesion() {
    setVolverTrasEntrar(pantalla);
    setPantalla("cuenta");
  }

  function sesionIniciada() {
    setPantalla(volverTrasEntrar);
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={estilos.pantalla} edges={["top", "left", "right", "bottom"]}>
        <StatusBar style="light" />
        <View style={estilos.encabezado}>
          <Text style={estilos.titulo}>Virtual Game Store</Text>
          <Text style={estilos.subtitulo}>Videojuegos para tu próxima aventura</Text>
        </View>
        {errorSesion && <Aviso mensaje={errorSesion} />}
        <View style={estilos.contenido}>
          {pantalla === "tienda" && (
            <PantallaInicio
              categoriaId={categoriaId}
              onAbrirProducto={(id) => {
                setProductoId(id);
                setPantalla("producto");
              }}
              onLimpiarCategoria={() => setCategoriaId(null)}
            />
          )}
          {pantalla === "categorias" && (
            <PantallaInicio
              soloCategorias
              onSeleccionarCategoria={(id) => {
                setCategoriaId(id);
                setPantalla("tienda");
              }}
            />
          )}
          {pantalla === "producto" && productoId !== null && (
            <PantallaProducto
              id={productoId}
              usuario={usuario}
              onVolver={() => setPantalla("tienda")}
              onRequerirSesion={solicitarSesion}
              onIrAlCarrito={() => setPantalla("carrito")}
            />
          )}
          {pantalla === "carrito" && (
            <PantallaCarrito usuario={usuario} onIniciarSesion={solicitarSesion} />
          )}
          {pantalla === "cuenta" && (
            <PantallaCuenta
              usuario={usuario}
              cargandoSesion={cargando}
              onEntrar={entrar}
              onRegistrar={registrar}
              onSalir={salir}
              onSesionIniciada={sesionIniciada}
            />
          )}
        </View>
        {pantalla !== "producto" && (
          <View style={estilos.navegacion}>
            {([
              ["tienda", "Tienda"],
              ["categorias", "Categorías"],
              ["carrito", "Carrito"],
              ["cuenta", usuario?.nombre ?? "Cuenta"],
            ] as const).map(([destino, titulo]) => (
              <Pressable
                key={destino}
                accessibilityRole="button"
                onPress={() => setPantalla(destino)}
                style={({ pressed }) => [
                  estilos.opcionNav,
                  pantalla === destino && estilos.opcionNavActiva,
                  pressed && estilos.opcionPresionada,
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={[estilos.textoNav, pantalla === destino && estilos.textoNavActivo]}
                >
                  {titulo}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

export default App;

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  encabezado: { backgroundColor: colores.primario, paddingHorizontal: 20, paddingVertical: 16 },
  titulo: { color: "#fff", fontSize: 21, fontWeight: "800" },
  subtitulo: { color: "#c5d5e0", fontSize: 12, marginTop: 3 },
  contenido: { flex: 1 },
  navegacion: {
    flexDirection: "row",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colores.borde,
    backgroundColor: "#fff",
    paddingHorizontal: 4,
    paddingTop: 8,
    paddingBottom: 8,
  },
  opcionNav: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 8 },
  opcionNavActiva: { borderRadius: 10, backgroundColor: colores.acentoClaro },
  opcionPresionada: { opacity: 0.65 },
  textoNav: { color: colores.textoSuave, fontSize: 11, fontWeight: "600" },
  textoNavActivo: { color: colores.acento, fontWeight: "800" },
});
