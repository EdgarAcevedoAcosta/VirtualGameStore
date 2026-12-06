# Virtual Game Store móvil
#En la rama de Main ya se actualizo esta parte vienen los archivos pdf de imágenes y partes del movil y el video
Aplicación móvil de la tienda, construida con React Native, TypeScript y Expo. La interfaz usa componentes nativos, hooks para el estado de pantalla y servicios Axios para conectarse con la API.

## Ejecutar con Expo Go

```bash
npm install
npm run start
```

Escanea el código QR desde Expo Go. Para iniciar directamente en una plataforma, usa `npm run android` o `npm run ios`.

Define `EXPO_PUBLIC_API_URL` en `.env` con la URL accesible de la API. En un teléfono físico, usa la IP local de la computadora en la red Wi-Fi en lugar de `localhost` (por ejemplo, `http://192.168.1.20:3000`). Asegúrate de que el teléfono pueda acceder a esa dirección y que la API esté iniciada.

## Funcionalidades

- Catálogo, búsqueda por nombre, filtros por categoría y detalle de videojuegos.
- Registro e inicio de sesión; la sesión se conserva en el almacenamiento seguro de Expo.
- Carrito editable, selección de dirección y confirmación de compra.
- Administración de direcciones e historial de compras.

Las pantallas protegidas requieren iniciar sesión. La aplicación usa los servicios de la API NestJS del repositorio.

## Validación

```bash
npm run typecheck
npm run build
```
