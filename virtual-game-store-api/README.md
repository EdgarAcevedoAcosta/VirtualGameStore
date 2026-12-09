## Description

API REST desarrollada con NestJS para administrar usuarios, autenticación, productos, categorías, direcciones, carritos de compra y compras de una tienda virtual de videojuegos.

## Requisitos previos para la instalación

- Node.js 20 O una Versión Compatible con las Dependencias del Proyecto.
- npm para Instalar y Ejecutar los Paquetes.
- MySQL o MariaDB en ejecución.
- Una base de datos llamada `VirtualGameStore` o el nombre configurado en `DATABASE_URL`.
- Git, opcional, para clonar y administrar el repositorio.

# Pasos para Configurar el Entorno de Desarrollo

## Para la Parte de la Api

```bash
$ npm install

.env # Pon tu Contraseña de root del Mysql

# Crea la Base de Datos con sus Tablas
$ npx prisma migrate dev --name inici

# Genera las Entidades
$ npx prima generate

# Crea las Entidades de Ejemplo para la Base de Datos
$ npx prima db seed

# Levanta el Servicio del la Api
$ npm run start:dev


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

## Tecnologías utilizadas

- Node.js y TypeScript
- NestJS 11
- Prisma ORM 7
- MySQL/MariaDB
- Passport y JWT para Autenticación
- bcryptjs para el Cifrado de Contraseñas
- class-validator y Class-Transformer
- Swagger/OpenAPI
- Jest y Supertest
- ESLint y Prettier

## Estructura General del Proyecto

```text
virtual-game-store-api/
├── prisma/
│   ├── migrations/       # Migraciones de la base de datos
│   ├── schema.prisma     # Modelos y configuración de Prisma
│   └── seed.ts           # Datos iniciales
├── public/               # Archivos e imágenes estáticos
├── src/
│   ├── auth/             # Autenticación, JWT, roles y guards
│   ├── carritoCompras/   # Gestión de carritos
│   ├── categorias/       # Gestión de categorías
│   ├── compras/          # Gestión de compras
│   ├── comun/            # Filtros, interceptores y middleware
│   ├── direcciones/      # Gestión de direcciones
│   ├── prisma/           # Módulo y servicio de Prisma
│   ├── productoCarritos/ # Productos asociados a cada carrito
│   ├── productos/        # Gestión de productos
│   ├── usuarios/         # Gestión de usuarios
│   ├── app.module.ts     # Módulo principal
│   └── main.ts           # Configuración e inicio de la aplicación
├── package.json
└── README.md
```

# Diagrama Algo mas Visual

[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/edgaracevedoacosta/virtualgamestore?utm_source=readme&utm_medium=badge)

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```
