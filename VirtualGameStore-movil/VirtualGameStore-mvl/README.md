# Virtual Game Store móvil

video: https://youtu.be/eAz1ggC_wOg

Aplicación móvil de la tienda, construida con React Native, TypeScript y Expo. La interfaz usa componentes nativos, hooks para el estado de pantalla y servicios Axios para conectarse con la API.

## Requisitos previos para la instalación

- Node.js con npm.
- Expo CLI Disponible Mediante los Scripts de npm.
- Expo Go Instalado en un Dispositivo Android o iOS para Ejecutar la Aplicación Móvil.
- Android Studio y el SDK de Android, Unicamente para Ejecutar o Compilar la Versión Nativa con un Emulador o Dispositivo Fisico.
- API NestJS del Proyecto Iniciada y Accesible Desde el Dispositivo o Emulador.
- Una Variable de Entorno `EXPO_PUBLIC_API_URL` en el Archivo `.env` con la URL de la API.
- Conexión a la Misma Red Wi-Fi para Probar el Proyecto con un Teléfono Físico.

# Pasos para Configurar el Entorno de Desarrollo

## Para la Parte de la Api

```bash
$ npm install

# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Para la Parte del Cliente (frt)

```bash
$ npm install

$ npm run dev
```

## Para la Parte del Administrador

```bash
$ npm install

$ ng build

$ ng serve
```

Una vez que corra el Comando Entrar al Navegador y Poner `http://localhost:4200/`. La Aplicación te Mandara a la Pantalla de Inicio de Sesión donde colocaras el correo y la contraseña.

## Para la Parte Movil

```bash
$ npm install

$ npm run start

```

## Ejecutar con Expo Go

```bash
npm install
npm run start
```

Escanea el código QR desde Expo Go. Para iniciar directamente en una plataforma, usa `npm run android` o `npm run ios`.

Define `EXPO_PUBLIC_API_URL` en `.env` con la URL accesible de la API. En un teléfono físico, usa la IP local de la computadora en la red Wi-Fi en lugar de `localhost` (por ejemplo, `http://192.168.1.20:3000`). Asegúrate de que el teléfono pueda acceder a esa dirección y que la API esté iniciada.

La aplicación usa `http://localhost:3000` como API de forma predeterminada. Para usar otra URL, define `VITE_URL_API` en un archivo `.env`.

El API NestJS correspondiente está en `../../virtual-game-store-api`. Configura allí sus variables de entorno y base de datos antes de iniciarlo con `npm run start:dev`.

## Tecnologías utilizadas

- React Native 0.88.
- React 19.
- TypeScript.
- Expo 58.
- Expo CLI y Expo Go.
- Axios para las Solicitudes HTTP.
- React Native Safe Area Context.
- Expo Secure Store para Conservar la sesión.
- API NestJS y Base de Datos del Proyecto Web (Clientes).

## Estructura general del proyecto

```text
VirtualGameStore-mvl/
├── App.tsx                 # Punto de entrada de la navegación principal
├── android/                # Proyecto nativo de Android
├── src/
│   ├── componentes/        # Componentes reutilizables de la interfaz
│   ├── hooks/              # Hooks para cargar datos y administrar estados
│   ├── pantallas/          # Inicio, producto, carrito y cuenta
│   ├── servicios/          # Comunicación con la API por Axios
│   └── Tipos.ts            # Tipos compartidos de la aplicación
├── public/                 # Recursos públicos
├── app.json                # Configuración de Expo y Android
├── package.json            # Dependencias y scripts
└── tsconfig.json           # Configuración de TypeScript
```

# Diagrama Algo mas Visual

[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/edgaracevedoacosta/virtualgamestore?utm_source=readme&utm_medium=badge)

# Cuentas de prueba

El admin usa la contraseña **`admin123`**.

| Correo                | Rol     | contraseña |
| --------------------- | ------- | ---------- |
| `juan@gmail.com`      | cliente | juan123    |
| `admin@gamestore.com` | admin   | admin123   |
| `maria@gmail.com`     | cliente | maria123   |

## Funcionalidades

- Catálogo, búsqueda por nombre, filtros por categoría y detalle de videojuegos.
- Registro e inicio de sesión: la sesión se conserva en el almacenamiento seguro de Expo.
- Carrito editable, selección de dirección y confirmación de compra.
- Administración de direcciones e historial de compras.

Las pantallas protegidas requieren iniciar sesión. La aplicación usa los servicios de la API NestJS del repositorio.

## Validación

```bash
npm run typecheck
npm run build
```
