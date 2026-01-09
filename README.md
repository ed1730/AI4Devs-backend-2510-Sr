# LTI - Talent Tracking System | EN

This project is a full-stack application with a React frontend and an Express backend using Prisma as an ORM. The frontend is started with Create React App, and the backend is written in TypeScript.

## Explanation of Directories and Files

- `backend/`: Contains the server-side code written in Node.js.
  - `src/`: Contains the source code for the backend.
    - `index.ts`: The entry point for the backend server.
    - `application/`: Contains the application logic.
    - `domain/`: Contains the business logic.
    - `infrastructure/`: Contains code that communicates with the database.
    - `presentation/`: Contains code related to the presentation layer (such as controllers).
    - `routes/`: Contains the route definitions for the API.
    - `tests/`: Contains test files.
  - `prisma/`: Contains the Prisma schema file for ORM.
  - `tsconfig.json`: TypeScript configuration file.
- `frontend/`: Contains the client-side code written in React."
  - `src/`: Contains the source code for the frontend.
  - `public/`: Contains static files such as the HTML file and images.
  - `build/`: Contains the production-ready build of the frontend.
- `.env`: Contains the environment variables.
- `docker-compose.yml`: Contains the Docker Compose configuration to manage your application's services.
- `README.md`: This file contains information about the project and instructions on how to run it.

## Project Structure

The project is divided into two main directories: `frontend` and `backend`.

### Frontend

The frontend is a React application, and its main files are located in the src directory. The public directory contains static assets, and the build directory contains the production build of the application.

### Backend

The backend is an Express application written in TypeScript. The src directory contains the source code, divided into several subdirectories:

- `application`: Contains the application logic.
- `domain`: Contains the domain models.
- `infrastructure`: Contains code related to the infrastructure.
- `presentation`: Contains code related to the presentation layer.
- `routes`: Contains the application routes.
- `tests`: Contains the application tests.

The `prisma` directory contains the Prisma schema.

## First steps

To get started with this project, follow these steps in order:

### 1. Clone the repository

```sh
git clone <repository-url>
cd AI4Devs-backend-2510-Sr
```

### 2. Set up and start the database with Docker

```sh
# From the project root directory
docker-compose up -d
```

This will start PostgreSQL in a Docker container in the background.

### 3. Configure environment variables

Make sure you have a `.env` file in the `backend/` directory with the following configuration:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/mydatabase"
PORT=3010
```

### 4. Install backend dependencies

```sh
cd backend
npm install
```

### 5. Set up Prisma and database

```sh
# Generate Prisma client
npx prisma generate

# Apply migrations to the database
npx prisma migrate dev

# Populate the database with initial data (seed)
npm run seed
```

**Note:** The `npm run seed` command runs the script configured in `package.json` that uses `ts-node` to execute the `prisma/seed.ts` file.

### 6. Start the backend server

In a terminal, run:

```sh
cd backend
npm run dev
```

The backend server will be running in development mode at http://localhost:3010 with auto-reload.

**Alternative for production:**
```sh
cd backend
npm run build
npm start
```

### 7. Install frontend dependencies

In a new terminal, run:

```sh
cd frontend
npm install
```

**Note:** This will install all dependencies including the new drag & drop libraries:
- `@dnd-kit/core`
- `@dnd-kit/sortable`
- `@dnd-kit/utilities`

### 8. Start the frontend server

```sh
cd frontend
npm start
```

The frontend will be available at http://localhost:3000 and will open automatically in your browser.

### URL Summary

- **Backend API:** http://localhost:3010
- **Frontend:** http://localhost:3000
- **PostgreSQL:** localhost:5432

### Useful Commands

**Backend:**
```sh
cd backend
npm run dev          # Start in development mode with auto-reload
npm run build        # Compile TypeScript
npm start            # Start in production mode
npm run seed         # Run database seed
npx prisma studio    # Open Prisma Studio to view/edit data
```

**Frontend:**
```sh
cd frontend
npm start            # Start development server
npm run build        # Create production build
npm test             # Run tests
```

**Docker:**
```sh
docker-compose up -d     # Start database in background
docker-compose down      # Stop and remove containers
docker-compose logs -f   # View container logs
```

## Docker and PostgreSQL

This project uses Docker to run a PostgreSQL database. Here's how to set it up:

Install Docker on your machine if you haven't done so already. You can download it from here.
Navigate to the root directory of the project in your terminal.
Run the following command to start the Docker container:

```
docker-compose up -d
```
This will start a PostgreSQL database in a Docker container. The -d flag runs the container in detached mode, which means it runs in the background.

To access the PostgreSQL database, you can use any PostgreSQL client with the following connection details:

- Host: localhost
- Port: 5432
- User: postgres
- Password: password
- Database: mydatabase
  
Please replace User, Password, and Database with the actual username, password, and database name specified in your .env file.

To stop the Docker container, run the following command:

```
docker-compose down
```
### Details about Prisma and Migrations

The project uses Prisma as an ORM to manage the database. Migrations are located in `backend/prisma/migrations/` and are automatically applied when you run `npx prisma migrate dev`.

**Important notes about the seed:**
- The `prisma/seed.ts` file is configured to use `upsert` instead of `create`, making it idempotent (can be run multiple times without duplicating data).
- The seed creates essential data for the system to function:
  - Companies
  - Positions with `Published` status and `isVisible: true`
  - Interview flows (InterviewFlows)
  - Interview steps (InterviewSteps)
  - Interview types (InterviewTypes)
  - Interview results (InterviewResults): Pendiente, En Revisión, Aceptado, Rechazado
  - Employees

If you need to reset the database from scratch:

```sh
cd backend
npx prisma migrate reset  # Drops data, applies migrations and runs seed
```

Once you have completed all the steps, you should be able to save new candidates, both via web and via API, view them in the database, and retrieve them using GET by ID.

```
POST http://localhost:3010/candidates
{
    "firstName": "Albert",
    "lastName": "Saelices",
    "email": "albert.saelices@gmail.com",
    "phone": "656874937",
    "address": "Calle Sant Dalmir 2, 5ºB. Barcelona",
    "educations": [
        {
            "institution": "UC3M",
            "title": "Computer Science",
            "startDate": "2006-12-31",
            "endDate": "2010-12-26"
        }
    ],
    "workExperiences": [
        {
            "company": "Coca Cola",
            "position": "SWE",
            "description": "",
            "startDate": "2011-01-13",
            "endDate": "2013-01-17"
        }
    ],
    "cv": {
        "filePath": "uploads/1715760936750-cv.pdf",
        "fileType": "application/pdf"
    }
}
```

--------------------------------------------

# LTI - Sistema de Seguimiento de Talento | ES

Este proyecto es una aplicación full-stack con un frontend en React y un backend en Express usando Prisma como un ORM. El frontend se inicia con Create React App y el backend está escrito en TypeScript.

## Explicación de Directorios y Archivos

- `backend/`: Contiene el código del lado del servidor escrito en Node.js.
  - `src/`: Contiene el código fuente para el backend.
    - `index.ts`: El punto de entrada para el servidor backend.
    - `application/`: Contiene la lógica de aplicación.
    - `domain/`: Contiene la lógica de negocio.
    - `infrastructure/`: Contiene código que se comunica con la base de datos.
    - `presentation/`: Contiene código relacionado con la capa de presentación (como controladores).
    - `routes/`: Contiene las definiciones de rutas para la API.
    - `tests/`: Contiene archivos de prueba.
  - `prisma/`: Contiene el archivo de esquema de Prisma para ORM.
  - `tsconfig.json`: Archivo de configuración de TypeScript.
- `frontend/`: Contiene el código del lado del cliente escrito en React.
  - `src/`: Contiene el código fuente para el frontend.
  - `public/`: Contiene archivos estáticos como el archivo HTML e imágenes.
  - `build/`: Contiene la construcción lista para producción del frontend.
- `.env`: Contiene las variables de entorno.
- `docker-compose.yml`: Contiene la configuración de Docker Compose para gestionar los servicios de tu aplicación.
- `README.md`: Este archivo, contiene información sobre el proyecto e instrucciones sobre cómo ejecutarlo.

## Estructura del Proyecto

El proyecto está dividido en dos directorios principales: `frontend` y `backend`.

### Frontend

El frontend es una aplicación React y sus archivos principales están ubicados en el directorio `src`. El directorio `public` contiene activos estáticos y el directorio `build` contiene la construcción de producción de la aplicación.

### Backend

El backend es una aplicación Express escrita en TypeScript. El directorio `src` contiene el código fuente, dividido en varios subdirectorios:

- `application`: Contiene la lógica de aplicación.
- `domain`: Contiene los modelos de dominio.
- `infrastructure`: Contiene código relacionado con la infraestructura.
- `presentation`: Contiene código relacionado con la capa de presentación.
- `routes`: Contiene las rutas de la aplicación.
- `tests`: Contiene las pruebas de la aplicación.

El directorio `prisma` contiene el esquema de Prisma.

## Primeros Pasos

Para comenzar con este proyecto, sigue estos pasos en orden:

### 1. Clonar el repositorio

```sh
git clone <url-del-repositorio>
cd AI4Devs-backend-2510-Sr
```

### 2. Configurar y levantar la base de datos con Docker

```sh
# Desde el directorio raíz del proyecto
docker-compose up -d
```

Esto iniciará PostgreSQL en un contenedor Docker en segundo plano.

### 3. Configurar variables de entorno

Asegúrate de tener un archivo `.env` en el directorio `backend/` con la siguiente configuración:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/mydatabase"
PORT=3010
```

### 4. Instalar dependencias del backend

```sh
cd backend
npm install
```

### 5. Configurar Prisma y la base de datos

```sh
# Generar el cliente de Prisma
npx prisma generate

# Aplicar las migraciones a la base de datos
npx prisma migrate dev

# Poblar la base de datos con datos iniciales (seed)
npm run seed
```

**Nota:** El comando `npm run seed` ejecuta el script configurado en `package.json` que utiliza `ts-node` para ejecutar el archivo `prisma/seed.ts`.

### 6. Iniciar el servidor backend

En una terminal, ejecuta:

```sh
cd backend
npm run dev
```

El servidor backend estará corriendo en modo desarrollo en http://localhost:3010 con recarga automática.

**Alternativa para producción:**
```sh
cd backend
npm run build
npm start
```

### 7. Instalar dependencias del frontend

En una nueva terminal, ejecuta:

```sh
cd frontend
npm install
```

**Nota:** Esto instalará todas las dependencias incluyendo las nuevas librerías para drag & drop:
- `@dnd-kit/core`
- `@dnd-kit/sortable`
- `@dnd-kit/utilities`

### 8. Iniciar el servidor frontend

```sh
cd frontend
npm start
```

El frontend estará disponible en http://localhost:3000 y se abrirá automáticamente en tu navegador.

### Resumen de URLs

- **Backend API:** http://localhost:3010
- **Frontend:** http://localhost:3000
- **PostgreSQL:** localhost:5432

### Comandos útiles

**Backend:**
```sh
cd backend
npm run dev          # Iniciar en modo desarrollo con recarga automática
npm run build        # Compilar TypeScript
npm start            # Iniciar en modo producción
npm run seed         # Ejecutar seed de la base de datos
npx prisma studio    # Abrir Prisma Studio para ver/editar datos
```

**Frontend:**
```sh
cd frontend
npm start            # Iniciar servidor de desarrollo
npm run build        # Crear build de producción
npm test             # Ejecutar tests
```

**Docker:**
```sh
docker-compose up -d     # Iniciar base de datos en segundo plano
docker-compose down      # Detener y eliminar contenedores
docker-compose logs -f   # Ver logs de los contenedores
```

## Docker y PostgreSQL

Este proyecto usa Docker para ejecutar una base de datos PostgreSQL. Así es cómo ponerlo en marcha:

Instala Docker en tu máquina si aún no lo has hecho. Puedes descargarlo desde aquí.
Navega al directorio raíz del proyecto en tu terminal.
Ejecuta el siguiente comando para iniciar el contenedor Docker:
```
docker-compose up -d
```
Esto iniciará una base de datos PostgreSQL en un contenedor Docker. La bandera -d corre el contenedor en modo separado, lo que significa que se ejecuta en segundo plano.

Para acceder a la base de datos PostgreSQL, puedes usar cualquier cliente PostgreSQL con los siguientes detalles de conexión:
 - Host: localhost
 - Port: 5432
 - User: postgres
 - Password: password
 - Database: mydatabase

Por favor, reemplaza User, Password y Database con el usuario, la contraseña y el nombre de la base de datos reales especificados en tu archivo .env.

Para detener el contenedor Docker, ejecuta el siguiente comando:
```
docker-compose down
```

### Detalles sobre Prisma y Migraciones

El proyecto utiliza Prisma como ORM para gestionar la base de datos. Las migraciones se encuentran en `backend/prisma/migrations/` y se aplican automáticamente cuando ejecutas `npx prisma migrate dev`.

**Notas importantes sobre el seed:**
- El archivo `prisma/seed.ts` está configurado para usar `upsert` en lugar de `create`, lo que lo hace idempotente (puede ejecutarse múltiples veces sin duplicar datos).
- El seed crea datos esenciales para el funcionamiento del sistema:
  - Empresas (Companies)
  - Posiciones (Positions) con estado `Published` e `isVisible: true`
  - Flujos de entrevista (InterviewFlows)
  - Pasos de entrevista (InterviewSteps)
  - Tipos de entrevista (InterviewTypes)
  - Resultados de entrevista (InterviewResults): Pendiente, En Revisión, Aceptado, Rechazado
  - Empleados (Employees)

Si necesitas reiniciar la base de datos desde cero:

```sh
cd backend
npx prisma migrate reset  # Elimina datos, aplica migraciones y ejecuta seed
```

## Funcionalidades Implementadas

### Gestión de Candidatos con Vista Kanban

El sistema incluye una vista Kanban para gestionar candidatos por posición, organizados según el estado de sus entrevistas:

- **Vista Kanban por Posición:** Visualización de candidatos organizados en columnas según su estado (Pendiente, En Revisión, Aceptado, Rechazado)
- **Drag & Drop:** Arrastra y suelta tarjetas de candidatos entre columnas para actualizar su estado automáticamente
- **Actualización en Tiempo Real:** Los cambios se sincronizan inmediatamente con el backend
- **Feedback Visual:** Indicadores visuales durante el arrastre y al soltar tarjetas

### Endpoints Principales

- `GET /positions/:id/candidates` - Obtener candidatos por posición
- `PUT /candidates/:id/stage` - Actualizar estado del candidato (usado en drag & drop)
- `GET /interview-results` - Obtener todos los resultados de entrevista disponibles

### Acceso a la Vista Kanban

1. Accede al frontend en http://localhost:3000
2. Navega al menú "Gestión de Candidatos"
3. Selecciona una posición del dropdown
4. Visualiza y gestiona los candidatos arrastrándolos entre columnas

Una vez has dado todos los pasos, deberías poder guardar nuevos candidatos, tanto via web, como via API, verlos en la base de datos y obtenerlos mediante GET por id.

```
POST http://localhost:3010/candidates
{
    "firstName": "Albert",
    "lastName": "Saelices",
    "email": "albert.saelices@gmail.com",
    "phone": "656874937",
    "address": "Calle Sant Dalmir 2, 5ºB. Barcelona",
    "educations": [
        {
            "institution": "UC3M",
            "title": "Computer Science",
            "startDate": "2006-12-31",
            "endDate": "2010-12-26"
        }
    ],
    "workExperiences": [
        {
            "company": "Coca Cola",
            "position": "SWE",
            "description": "",
            "startDate": "2011-01-13",
            "endDate": "2013-01-17"
        }
    ],
    "cv": {
        "filePath": "uploads/1715760936750-cv.pdf",
        "fileType": "application/pdf"
    }
}
```

