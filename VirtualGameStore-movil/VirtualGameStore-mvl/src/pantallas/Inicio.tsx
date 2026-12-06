import { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Aviso, Boton, Cargando, colores, EtiquetaPulsable, ListaHorizontal, Tarjeta, TarjetaProducto, Titulo } from "../componentes/UI";
import { useCategorias } from "../hooks/useCategorias";
import { useProductos } from "../hooks/useProductos";

export function PantallaInicio({
  soloCategorias = false,
  categoriaId = null,
  onAbrirProducto,
  onLimpiarCategoria,
  onSeleccionarCategoria,
}: {
  soloCategorias?: boolean;
  categoriaId?: number | null;
  onAbrirProducto?: (id: number) => void;
  onLimpiarCategoria?: () => void;
  onSeleccionarCategoria?: (id: number) => void;
}) {
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState(categoriaId ? String(categoriaId) : "");
  const {
    productos,
    cargando: cargandoProductos,
    error: errorProductos,
    reintentar: reintentarProductos,
  } = useProductos();
  const {
    categorias,
    cargando: cargandoCategorias,
    error: errorCategorias,
    reintentar: reintentarCategorias,
  } = useCategorias();

  useEffect(() => {
    setFiltro(categoriaId ? String(categoriaId) : "");
  }, [categoriaId]);

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLocaleLowerCase();
    return productos.filter((producto) => {
      const coincideNombre = producto.nombre.toLocaleLowerCase().includes(texto);
      const coincideCategoria =
        !filtro ||
        producto.categorias?.some((categoria) => String(categoria.idCategoria) === filtro);
      return coincideNombre && coincideCategoria;
    });
  }, [busqueda, filtro, productos]);

  if (soloCategorias) {
    return (
      <ScrollView contentContainerStyle={estilos.contenido}>
        <Titulo titulo="Categorías" descripcion="Elige una para explorar sus videojuegos." />
        {cargandoCategorias && <Cargando />}
        {errorCategorias && (
          <View style={estilos.bloqueAviso}>
            <Aviso mensaje={errorCategorias} />
            <Boton texto="Reintentar" onPress={reintentarCategorias} secundario />
          </View>
        )}
        {!cargandoCategorias && !errorCategorias && categorias.length === 0 && (
          <Aviso mensaje="Todavía no hay categorías disponibles." tipo="info" />
        )}
        {!cargandoCategorias && !errorCategorias && (
          <View style={estilos.categorias}>
            {categorias.map((categoria) => (
              <Tarjeta
                key={categoria.idCategoria}
                onPress={() => onSeleccionarCategoria?.(categoria.idCategoria)}
              >
                <View style={estilos.cuerpoCategoria}>
                  <Text style={estilos.nombreCategoria}>{categoria.nombre}</Text>
                  <Text style={estilos.ayudaCategoria}>Ver videojuegos de esta categoría</Text>
                </View>
              </Tarjeta>
            ))}
          </View>
        )}
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
      <Titulo titulo="Videojuegos" descripcion="Encuentra tu próximo juego favorito." />
      <TextInput
        accessibilityLabel="Buscar videojuegos por nombre"
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar videojuegos..."
        placeholderTextColor="#8a9aa6"
        returnKeyType="search"
        style={estilos.busqueda}
      />
      {errorCategorias ? (
        <View style={estilos.bloqueAviso}>
          <Aviso mensaje={errorCategorias} />
          <Boton texto="Reintentar categorías" onPress={reintentarCategorias} secundario />
        </View>
      ) : (
        <ListaHorizontal>
          <EtiquetaPulsable
            texto="Todas"
            activo={!filtro}
            onPress={() => {
              setFiltro("");
              onLimpiarCategoria?.();
            }}
          />
          {categorias.map((categoria) => (
            <EtiquetaPulsable
              key={categoria.idCategoria}
              texto={categoria.nombre}
              activo={filtro === String(categoria.idCategoria)}
              onPress={() => setFiltro(String(categoria.idCategoria))}
            />
          ))}
        </ListaHorizontal>
      )}
      {filtro && (
        <Text style={estilos.filtroActivo}>
          Filtrado por {categorias.find((categoria) => String(categoria.idCategoria) === filtro)?.nombre}
        </Text>
      )}
      {cargandoProductos && <Cargando />}
      {errorProductos && (
        <View style={estilos.bloqueAviso}>
          <Aviso mensaje={errorProductos} />
          <Boton texto="Reintentar" onPress={reintentarProductos} secundario />
        </View>
      )}
      {!cargandoProductos && !errorProductos && filtrados.length === 0 && (
        <Aviso mensaje="No encontramos videojuegos con esos filtros." tipo="info" />
      )}
      {!cargandoProductos && !errorProductos && filtrados.length > 0 && (
        <View style={estilos.productos}>
          {filtrados.map((producto) => (
            <View key={producto.idProducto} style={estilos.producto}>
              <TarjetaProducto
                producto={producto}
                onPress={() => onAbrirProducto?.(producto.idProducto)}
              />
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  contenido: { padding: 16, paddingBottom: 28, gap: 14 },
  busqueda: {
    minHeight: 46,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 11,
    color: colores.texto,
    backgroundColor: "#fff",
    fontSize: 15,
  },
  filtroActivo: { marginTop: 6, color: colores.textoSuave, fontSize: 12 },
  productos: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -5, rowGap: 10 },
  producto: { width: "50%", paddingHorizontal: 5 },
  categorias: { gap: 10 },
  nombreCategoria: { color: colores.texto, fontSize: 17, fontWeight: "700" },
  ayudaCategoria: { color: colores.textoSuave, fontSize: 12, marginTop: 6 },
  cuerpoCategoria: { padding: 14 },
  bloqueAviso: { gap: 10 },
});
