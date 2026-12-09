# Virtual Game Store

Frontend de la tienda de videojuegos, construido con React, TypeScript y Vite.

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

$ ng serve
```

## Para la Parte Movil

```bash
$ npm install

$ npm run start
```

La aplicación usa `http://localhost:3000` como API de forma predeterminada. Para usar otra URL, define `VITE_URL_API` en un archivo `.env`.

El API NestJS correspondiente está en `../../virtual-game-store-api`. Configura allí sus variables de entorno y base de datos antes de iniciarlo con `npm run start:dev`.

## Tecnologías utilizadas

- React 19 y TypeScript para la interfaz y la lógica de la aplicación.
- Vite para el servidor de desarrollo y la compilación.
- React Router para la navegación entre páginas.
- Zustand para el estado compartido.
- Axios para las solicitudes al API REST.
- Oxlint para el análisis estático del código.

## Estructura general del proyecto

```text
src/
├── assets/         Recursos estáticos importados desde el código
├── componentes/   Componentes reutilizables de interfaz
├── estado/        Estado compartido de la aplicación
├── hooks/         Hooks personalizados
├── paginas/       Páginas asociadas a las rutas
├── servicios/     Comunicación con el API, agrupada por recurso
├── sesion/        Contexto y lógica de autenticación
├── App.tsx        Definición de rutas
├── Tipos.ts       Tipos de las entidades compartidas
└── main.tsx       Punto de entrada de React

public/            Recursos servidos directamente, como iconos
```

## Diagrama Algo mas Visual

[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/edgaracevedoacosta/virtualgamestore?utm_source=readme&utm_medium=badge)

## Funcionalidades

- Registro con confirmación de contraseña e inicio de sesión; el registro inicia la sesión automáticamente.
- Catálogo, búsqueda por nombre, filtro por categoría y detalle de producto.
- Direcciones de entrega, carrito editable, confirmación de compra e historial.
- Carrito, direcciones e historial requieren una sesión iniciada.

## Validación

```bash
npm run build
npm run lint
```
