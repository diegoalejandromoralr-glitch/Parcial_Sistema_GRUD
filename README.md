# CRUD Estudiantes - Sistema de Gestión

Sistema completo de gestión de estudiantes con backend Node.js/Express + Supabase y frontend en Angular.

## Estructura del Proyecto

```text
GRUD_ESTUDIANTE/
├── SISTEMA_ESTUDIANTES_API/    # Backend (Node.js + Express)
│   ├── src/config/db.js        # Configuración de base de datos
│   ├── src/index.js            # Punto de entrada de la API
│   └── .env                    # Variables de entorno (Debe crearse)
├── SISTEMA_ESTUDIANTES_WEB/    # Frontend (Angular)
│   └── src/app/
│       ├── models/             # Interfaces TypeScript
│       ├── services/           # Servicios HTTP
│       └── components/         # Componentes (lista y formulario)
└── README.md                   # Este archivo
```

## Requisitos Previos

- **Node.js** (v18 o superior)
- **npm** (v9 o superior)
- **Angular CLI** instalado globalmente:
  ```bash
  npm install -g @angular/cli
  ```
  *(Nota: Si usas Windows/PowerShell y te da un error de "ejecución de scripts deshabilitada", puedes ejecutar este comando en PowerShell como Administrador: `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`)*

---

## 🚀 Instalación y Ejecución

Sigue estos pasos en orden para poner a funcionar el sistema correctamente:

### 1. Configurar y Ejecutar el Backend (API)

El backend es el puente entre la página web y la base de datos en Supabase. Se ejecuta localmente en tu computadora.

1. Abre una terminal y navega a la carpeta del backend:
   ```bash
   cd SISTEMA_ESTUDIANTES_API
   ```
2. Instala las dependencias necesarias:
   ```bash
   npm install
   ```
3. Crea un archivo llamado `.env` en la raíz de `SISTEMA_ESTUDIANTES_API/` (junto al package.json) y agrega tus credenciales de Supabase:
   ```env
   PORT=4000
   SUPABASE_URL=https://[TU-PROYECTO].supabase.co
   SUPABASE_ANON_KEY=[TU-ANON-KEY]
   ```
4. Inicia el servidor:
   ```bash
   npm start
   ```
   Verás un mensaje indicando: `Servidor corriendo en http://localhost:4000`

### 2. Configurar y Ejecutar el Frontend (Angular)

El frontend es la interfaz gráfica donde los usuarios interactuarán con el sistema.

1. **Abre una nueva terminal** (deja la del backend corriendo en la otra) y navega a la carpeta del frontend:
   ```bash
   cd SISTEMA_ESTUDIANTES_WEB
   ```
2. Instala las dependencias frontend:
   ```bash
   npm install
   ```
3. Inicia la aplicación Angular:
   ```bash
   ng serve
   ```
   *(Nota: Si usas Windows/PowerShell y te da un error al ejecutar `ng serve`, intenta ejecutar `npm run start`)*
4. Abre tu navegador de preferencia y visita: **[http://localhost:4200](http://localhost:4200)**

---

## ⚙️ Base de Datos (Supabase)

El sistema utiliza una base de datos PostgreSQL alojada en Supabase. Debes crear una tabla llamada `estudiantes` con la siguiente estructura:

- `identificacion`: `int4` o `serial` (Primary Key)
- `nombre`: `varchar` (Min. 3 caracteres)
- `carnet`: `varchar` (Único)
- `correo electr`: `varchar` (Email válido)
- `carrera`: `varchar`
- `semestre`: `int4` (Rango 1-12)
- `estado`: `varchar` (Activo / Inactivo, Default: 'Activo')

---

## 📋 Funcionalidades del Sistema

### Funciones Principales (Frontend)
- ✅ Tabla de datos enriquecida.
- ✅ Búsqueda dinámica y filtrado en tiempo real (por nombre, carné o email).
- ✅ Paginación completa y selector de registros por página.
- ✅ Formulario reactivo con validaciones estrictas.
- ✅ Crear, Editar y Eliminar registros (CRUD completo).
- ✅ Confirmaciones de acciones peligrosas utilizando *SweetAlert2*.
- ✅ Notificaciones y Loading spinners.

### Endpoints del Backend (API REST)
| Método | Ruta | Descripción |
|--------|------|-------------|
| **GET** | `/api/estudiantes` | Obtener lista de estudiantes (soporta `?search=X&page=1&limit=5`) |
| **GET** | `/api/estudiantes/:id` | Obtener un estudiante específico |
| **POST** | `/api/estudiantes` | Registrar nuevo estudiante |
| **PUT** | `/api/estudiantes/:id` | Actualizar datos de un estudiante |
| **DELETE** | `/api/estudiantes/:id` | Eliminar estudiante del sistema |

---

## 🛑 Detener el Sistema

Si deseas apagar el sistema:
1. Ve a la terminal donde está corriendo el Backend (`SISTEMA_ESTUDIANTES_API`) y presiona `Ctrl + C`. Acepta pulsando `S` o `Y` si te lo pregunta.
2. Ve a la terminal donde está corriendo el Frontend (`SISTEMA_ESTUDIANTES_WEB`) y haz lo mismo con `Ctrl + C`.
