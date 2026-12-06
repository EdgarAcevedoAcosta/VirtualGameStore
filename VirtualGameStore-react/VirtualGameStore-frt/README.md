# Virtual Game Store

Frontend de la tienda de videojuegos, construido con React, TypeScript y Vite.

## Desarrollo

```bash
npm ci
npm run dev
```

La aplicación usa `http://localhost:3000` como API de forma predeterminada. Para usar otra URL, define `VITE_URL_API` en un archivo `.env.local`.

El API NestJS correspondiente está en `../../virtual-game-store-api`. Configura allí sus variables de entorno y base de datos antes de iniciarlo con `npm run start:dev`.

## Funcionalidades

- Registro e inicio de sesión; el registro inicia la sesión automáticamente.
- Catálogo, búsqueda por nombre, filtro por categoría y detalle de producto.
- Direcciones de entrega, carrito editable, confirmación de compra e historial.
- Carrito, direcciones e historial requieren una sesión iniciada.

## Validación

```bash
npm run build
npm run lint
```
