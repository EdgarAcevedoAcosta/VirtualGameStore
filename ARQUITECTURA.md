# Arquitectura y flujos de Virtual Game Store

## 1. Vision general

Virtual Game Store es una aplicacion de comercio para videojuegos basada en cuatro componentes ejecutables:

- Portal web para clientes, desarrollado con React.
- Panel administrativo, desarrollado con Angular.
- Aplicacion movil, desarrollada con React Native y Expo.
- API REST central, desarrollada con NestJS, Prisma y MySQL.

La API es el punto central de integracion. Los tres clientes autentican usuarios, consultan el catalogo y realizan operaciones sobre el mismo modelo de datos.

```mermaid
flowchart LR
    C[Cliente web React<br/>Puerto 5173] -->|HTTP JSON + Bearer| API[NestJS API<br/>Puerto 3000]
    A[Panel administrativo Angular<br/>Puerto 4200] -->|HTTP JSON + Bearer| API
    M[Aplicacion movil Expo] -->|HTTP JSON + Bearer| API
    API -->|Prisma| DB[(MySQL)]
    API --> IMG[/Archivos estaticos public/]
```

## 2. Componentes

| Componente | Tecnologia | Responsabilidad |
|---|---|---|
| [Portal React](./VirtualGameStore-react/VirtualGameStore-frt) | React 19, React Router, Zustand, Axios, Vite | Catalogo, registro y login, perfil, carrito, direcciones e historial |
| [Panel Angular](./VirtualGameStore-administracion/VirtualGameStore-admin) | Angular, HttpClient, RxJS | Administracion de productos, categorias, usuarios, direcciones y compras |
| [Aplicacion movil](./VirtualGameStore-movil/VirtualGameStore-mvl) | React Native, Expo, Axios | Catalogo, detalle, cuenta, carrito y operacion basica de compra |
| [API NestJS](./virtual-game-store-api) | NestJS 11, Passport/JWT, Prisma 7 | Validacion, autenticacion, reglas de negocio y persistencia |

## 3. Arquitectura del portal React

React usa enrutamiento por paginas, contexto para sesion y Zustand para el estado del carrito.

```mermaid
flowchart TD
    App[App.tsx]
    App --> Router[React Router]
    Router --> Public[Catalogo, login y registro]
    Router --> Protected[Rutas protegidas]
    Protected --> Cart[Carrito]
    Protected --> Addresses[Direcciones]
    Protected --> Purchases[Historial]

    Cart --> Hooks[Hooks React]
    Hooks --> Services[Servicios HTTP Axios]
    Services --> API[NestJS]

    Session[ProveedorSesion] --> LocalStorage[(token + usuario)]
    Session --> Protected
```

- El proveedor de sesion decodifica el JWT, valida su expiracion y conserva `token` y `usuario` en `localStorage`.
- Axios agrega `Authorization: Bearer <token>` a cada peticion.
- Ante un 401 en una ruta distinta de login, elimina la sesion y emite `sesion-terminada`.
- Las rutas protegidas requieren un usuario cargado en el contexto React.

Las rutas principales son:

- `/productos`
- `/productos/:id`
- `/entrar`
- `/registro`
- `/carrito`
- `/mis-direcciones`
- `/registrar-direccion`
- `/mis-direcciones/:id/editar`
- `/mis-compras`

## 4. Arquitectura del panel Angular

Angular organiza la operacion administrativa mediante rutas protegidas y servicios HTTP.

```mermaid
flowchart TD
    Routes[app.routes.ts] --> Login[Login]
    Routes --> Guard[soloAdmin]
    Guard --> Panel[Panel]
    Panel --> Products[Productos]
    Panel --> Categories[Categorias]
    Panel --> Addresses[Direcciones]
    Panel --> Purchases[Compras]
    Panel --> Users[Usuarios]

    Panel --> ApiServices[Servicios API]
    ApiServices --> InterceptorToken[conToken]
    ApiServices --> Interceptor401[alFallar]
    InterceptorToken --> API[NestJS]
    Interceptor401 --> Login
```

El guard `soloAdmin` permite entrar al panel solo si el usuario guardado tiene el rol `admin`. Los interceptores envian el token Bearer y, ante un 401 distinto del login, cierran sesion y redirigen a `/login`.

Las operaciones administrativas cubren alta, consulta, edicion y eliminacion segun la entidad y el formulario disponible.

## 5. Arquitectura de la aplicacion movil

Expo mantiene el estado de pantalla dentro de `App.tsx` y la sesion dentro de `useSesion`.

```mermaid
flowchart TD
    App[App.tsx]
    App --> Store[Pantalla Tienda]
    App --> Product[Detalle de producto]
    App --> Cart[Carrito]
    App --> Account[Cuenta]

    Account --> SecureStore[(Expo Secure Store)]
    Store --> Hooks[Hooks]
    Product --> Hooks
    Cart --> Hooks
    Hooks --> Services[Servicios API]
    Services --> API[NestJS]
```

La navegacion usa cuatro estados: `tienda`, `producto`, `carrito` y `cuenta`. Al solicitar sesion, la aplicacion conserva la pantalla actual y vuelve a ella despues de iniciar o registrar una cuenta.

## 6. Arquitectura de la API

La API aplica una arquitectura por modulos y una separacion tipica entre transporte, dominio y persistencia.

```mermaid
flowchart TD
    Request[Peticion HTTP] --> Middleware[Peticion ID]
    Middleware --> Guards[JWT + Roles]
    Guards --> Validation[ValidationPipe]
    Validation --> Controller[Controller]
    Controller --> Service[Service]
    Service --> Repository[Repository Interface]
    Repository --> Prisma[Implementacion Prisma]
    Prisma --> MySQL[(MySQL)]

    Controller --> Swagger[/docs Swagger/]
    Response[Respuesta] --> Over[SobreInterceptor]
    Response --> Log[LoggingInterceptor]
    Response --> Delay[RetardoInterceptor]
    Over --> Client[Cliente]
```

Responsabilidades:

- `Controller`: expone rutas REST y recibe DTOs.
- `Service`: contiene casos de uso y delega persistencia.
- `Entidades/*Repository`: define contratos de persistencia.
- `infra/*PrismaRepository`: implementa contratos con Prisma.
- Middleware e interceptores: identificacion, bitacoras, envoltorio de respuesta y retardo.
- `DominioExceptionFilter`: transforma errores de dominio a respuestas HTTP.

El servidor agrega a las respuestas exitosas un sobre:

```json
{
  "data": {},
  "meta": {
    "ruta": "/productos",
    "duracionMs": 12,
    "timestamp": "2026-01-01T00:00:00.000Z"
  }
}
```

## 7. Modulos REST

| Modulo | Ruta base | Entidad principal |
|---|---|---|
| Auth | `/auth` | Sesion JWT |
| Usuarios | `/usuarios` | Usuario |
| Productos | `/productos` | Producto |
| Categorias | `/categorias` | Categoria |
| Direcciones | `/direcciones` | Direccion |
| Compras | `/compras` | Compra |
| Carrito | `/carritoCompras` | CarritoCompra |
| Lineas de carrito | `/productoCarritos` | ProductoCarrito |

La documentacion OpenAPI esta disponible en `/docs`. Las rutas de consulta de varias entidades estan marcadas como publicas con `@Publico()`; las demas operaciones requieren un JWT valido mediante el guard global.

## 8. Modelo de datos

```mermaid
erDiagram
    Usuario ||--o{ Direccion : tiene
    Usuario ||--o{ CarritoCompra : posee
    Usuario ||--o{ Compra : realiza
    Categoria ||--o{ Producto : clasifica
    Producto }o--o{ Categoria : pertenece
    CarritoCompra ||--o{ ProductoCarrito : contiene
    Producto ||--o{ ProductoCarrito : aparece_en
    CarritoCompra ||--o{ Compra : genera
    Direccion ||--o{ Compra : recibe

    Usuario {
        int idUsuario PK
        string nombre
        string correo UK
        string passwordHash
        string rol
        string activo
    }
    Producto {
        int idProducto PK
        string nombre
        string descripcion
        float precio
        int stock
        string imagenUrl
        string estado
    }
    Categoria {
        int idCategoria PK
        string nombre
    }
    Direccion {
        int idDireccion PK
        int idUsuario FK
        string calle
        string ciudad
        string codigoPostal
        string pais
    }
    CarritoCompra {
        int idCarrito PK
        int idUsuario FK
        float total
    }
    ProductoCarrito {
        int idProductoCarrito PK
        int idCarrito FK
        int idProducto FK
        int cantidad
    }
    Compra {
        int idCompra PK
        int idUsuario FK
        int idDireccion FK
        int idCarrito FK
        float total
        datetime fecha
        string estado
    }
```

Las relaciones estan configuradas con borrado en cascada. Las compras conservan una referencia al carrito utilizado, aunque al finalizar la compra las lineas de ese carrito son eliminadas y su total vuelve a cero.

## 9. Flujo de registro y login

```mermaid
sequenceDiagram
    actor U as Usuario
    participant W as Cliente web/movil
    participant P as Panel Angular
    participant A as POST /auth
    participant S as AuthService
    participant R as UsuarioRepository
    participant DB as MySQL

    U->>W: Ingresa datos
    W->>A: POST /auth/registro o /auth/login
    A->>S: Registrar o validar
    S->>R: Buscar usuario por correo
    R->>DB: SELECT usuario
    DB-->>R: Resultado
    R-->>S: Usuario o null
    alt Registro
        S->>S: Cifrar password con bcrypt
        S->>R: Guardar usuario
        R->>DB: INSERT usuario
    else Login
        S->>S: Comparar password con bcrypt
    end
    S->>S: Firmar JWT con sub, correo y rol
    S-->>W: access_token, usuario y expires_in
    W->>W: Guardar sesion y agregar Bearer a futuras llamadas
    alt Rol admin en el portal React
        W-->>U: Elegir entre la tienda y administrar
        U->>W: Elegir administrar
        W->>P: Abrir panel y transferir sesion por postMessage
        P->>P: Validar origen, rol y expiracion; guardar sesion
        P-->>W: Confirmar sesion administrativa
    end
```

El JWT expira despues de una hora. El payload contiene el identificador, correo y rol del usuario. Si el usuario inicia sesion como administrador en React, puede entrar a la tienda o abrir el panel Angular en otra pestana. La sesion se transfiere entre ambos origenes usando `postMessage` con validacion de origen; no se incluye el token en la URL. Angular valida el rol y la expiracion antes de guardar su propia sesion.

## 10. Flujo de exploracion del catalogo

```mermaid
sequenceDiagram
    actor U as Usuario
    participant W as Cliente
    participant API as API NestJS
    participant P as ProductoRepository
    participant C as CategoriaRepository
    participant DB as MySQL

    U->>W: Abre productos o selecciona categoria
    W->>API: GET /productos
    API->>P: listar()
    P->>DB: findMany()
    DB-->>P: Productos
    P-->>W: Lista dentro de data
    W->>API: GET /categorias
    API->>C: listar()
    C->>DB: findMany()
    DB-->>W: Categorias
    U->>W: Abre un producto
    W->>API: GET /productos/:id
```

Las imagenes se forman con `URL_API + imagenUrl` y pueden servirse como archivos estaticos desde `public` o como URLs completas.

## 11. Flujo de alta y mantenimiento del carrito

```mermaid
sequenceDiagram
    actor U as Usuario autenticado
    participant W as Cliente
    participant P as /productoCarritos
    participant C as /carritoCompras

    U->>W: Agrega producto
    W->>C: GET /carritoCompras
    C-->>W: Carritos del usuario
    alt No existe carrito
        W->>C: POST /carritoCompras
        C-->>W: Nuevo carrito
    end
    W->>P: GET /productoCarritos
    P-->>W: Lineas existentes
    alt Producto ya existe
        W->>P: PATCH /productoCarritos/:id
    else Producto nuevo
        W->>P: POST /productoCarritos
    end
    W->>P: GET /productoCarritos
    W->>W: Obtener precios de productos
    W->>C: PATCH /carritoCompras/:id con total recalculado
```

El frontend calcula el total sumando `precio * cantidad`. Antes de agregar o aumentar una linea valida contra el stock informado por el producto.

Cambiar cantidad, quitar una linea y recalcular el total son operaciones separadas contra la API. Esto hace al carrito funcional, pero no representa una transaccion atomica con el backend.

## 12. Flujo de compra

```mermaid
sequenceDiagram
    actor U as Usuario
    participant W as Cliente
    participant API as CompraRepository
    participant TX as Transaccion Prisma
    participant DB as MySQL

    U->>W: Selecciona direccion y confirma
    W->>API: POST /compras
    API->>TX: Iniciar transaccion
    TX->>DB: Buscar carrito con lineas y productos
    TX->>DB: Verificar propiedad del carrito
    TX->>DB: Verificar direccion del usuario
    loop Cada linea
        TX->>DB: Verificar stock
        TX->>DB: Decrementar stock condicionalmente
    end
    TX->>DB: Crear Compra con total calculado
    TX->>DB: Eliminar lineas del carrito
    TX->>DB: Poner total del carrito en cero
    TX-->>API: Compra creada
    API-->>W: Compra dentro de data
    W-->>U: Gracias por su compra
```

La transaccion valida:

- El carrito existe.
- Pertenece al usuario indicado.
- No esta vacio.
- La direccion pertenece al usuario.
- Cada producto existe y tiene stock suficiente.
- Las lineas no cambian durante la operacion.

El stock y el carrito se actualizan dentro de la transaccion. La fecha, direccion, estado y identificadores provienen del DTO creado por el cliente.

## 13. Flujo administrativo

```mermaid
sequenceDiagram
    actor A as Administrador
    participant W as Portal React
    participant P as Panel Angular
    participant G as soloAdmin
    participant API as NestJS
    participant DB as MySQL

    A->>W: Elige administrar en el portal React
    W->>P: Abrir panel y enviar sesion por postMessage
    P->>P: Validar origen, JWT y rol admin
    P->>G: Verificar usuario guardado
    alt Rol distinto de admin
        G-->>P: Redirigir a login
    else Rol admin
        G-->>P: Mostrar panel
    end
    A->>P: Crea, edita o elimina entidad
    P->>API: CRUD con Authorization Bearer
    API->>API: Validar JWT y DTO
    API->>DB: Ejecutar operacion Prisma
    DB-->>P: Resultado dentro de data
```

El panel cubre productos, categorias, direcciones, compras y usuarios. Los formularios envian los DTO correspondientes y las listas muestran y filtran los resultados devueltos por la API.

## 14. Manejo de seguridad

- Los passwords se almacenan como hash bcrypt con 10 rondas.
- Login y registro usan endpoints publicos.
- Las peticiones posteriores usan JWT Bearer.
- El JWT expira despues de una hora.
- Las respuestas de credenciales invalidas son genericas para no revelar correos registrados.
- Existe un guard global de autenticacion y otro guard para roles.
- El panel verifica el rol `admin` antes de mostrar sus rutas.
- Los endpoints globalmente protegidos usan JWT, aunque los controladores actuales no declaran `@Roles()` de manera uniforme.

## 15. Consideraciones y pendientes

Observados en el README de cierre del proyecto:

- No existe filtrado por varias categorias en una sola operacion.
- El historial no ofrece el detalle de productos de cada compra.

Adicionalmente, del comportamiento de implementacion:

- El filtrado por usuario en portal y movil se realiza en el frontend sobre resultados completos de `/compras`, `/carritoCompras` y `/direcciones`.
- Algunas operaciones de carrito estan distribuidas entre varias peticiones y no forman una transaccion REST unica.
- El stock se valida al agregar el producto y nuevamente al crear la compra.
- El rol administrado por el frontend no reemplaza controles backend de autorizacion; conviene declararlo explicitamente en las rutas administrativas de la API si esas operaciones deben limitarse a administradores.
