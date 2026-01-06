# SGAI - Sistema de Gestión Académica Internacional

Sistema integral para la gestión escolar con soporte para estudiantes internacionales.

## 🚀 Inicio Rápido

### 1. Instalar dependencias
```bash
npm install
```

### 2. Inicializar la base de datos
```bash
npm run db:init
```

### 3. Poblar con datos de ejemplo
```bash
node scripts/seed.js
```

### 4. Iniciar el servidor de desarrollo
```bash
npm run dev
```

### 5. Abrir en el navegador
```
http://localhost:3000
```

## 🔐 Credenciales de Acceso

- **Usuario:** admin
- **Contraseña:** admin123

## 📁 Estructura del Proyecto

```
SISTEMA_ACADEMICO/
├── database/
│   ├── schema.sql      # Esquema SQLite
│   └── sgai.db         # Base de datos (generada)
├── scripts/
│   ├── init-db.js      # Inicialización de DB
│   └── seed.js         # Datos de ejemplo
├── src/
│   ├── app/            # Next.js App Router
│   │   ├── api/        # API Routes
│   │   └── dashboard/  # Páginas del Dashboard
│   └── lib/            # Librerías (db, auth)
└── package.json
```

## 📊 Módulos Implementados

- ✅ Autenticación (JWT + RBAC)
- ✅ Dashboard con KPIs
- ✅ Gestión de Personas
- ✅ Gestión de Estudiantes
- ✅ Gestión de Docentes
- ✅ Catálogo de Cursos
- ✅ Estructura Académica (Niveles, Grados, Secciones)

## 🛠 Tecnologías

- **Frontend:** Next.js 14, React, Tailwind CSS
- **Backend:** Next.js API Routes
- **Database:** SQLite (better-sqlite3)
- **Auth:** JWT + bcryptjs
