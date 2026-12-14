# 🏛️ ARQUITECTURA DEL PROYECTO WEB (NEXT.JS + TAILWIND + SUPABASE / ORM)

Este documento establece la estructura, patrones y normas de desarrollo para aplicaciones web full-stack. **Cualquier código generado por IA debe cumplir estrictamente con estas directrices.**

---

## 1. 📂 Estructura del Proyecto (Next.js App Router)

```text
/
├── .github/
│   └── workflows/              # CI/CD para despliegue automático en Vercel
├── .dockerignore               # Archivos excluidos del contenedor Docker
├── Dockerfile                  # Configuración de Docker para entorno Node.js
├── docker-compose.yml          # Orquestador local para entorno idéntico
├── public/                     # Assets estáticos (imágenes, favicons, fuentes)
├── src/
│   ├── app/                    # App Router de Next.js (Rutas, layouts, APIs)
│   │   ├── api/                # Endpoints de Serverless Functions (Route Handlers)
│   │   ├── layout.jsx          # Layout raíz con proveedores globales y fuentes
│   │   ├── page.jsx            # Landing Page o Redirección principal
│   │   └── (auth)/             # Grupo de rutas de autenticación
│   ├── components/             # Componentes UI desacoplados
│   │   ├── ui/                 # Botones, inputs, modales responsivos (agnósticos)
│   │   ├── layout/             # Navbar, Sidebar, Footer adaptativos
│   │   └── modules/            # Componentes específicos por módulo de negocio
│   ├── lib/                    # Capa de Servicios, Base de Datos y Adaptadores
│   │   ├── supabase/           # Clientes y consultas de Supabase / ORM
│   │   └── db/                 # Adaptador de almacenamiento local (Dexie.js / IndexedDB)
│   ├── context/                # Estados globales de React (AuthContext, DbContext)
│   ├── hooks/                  # Custom Hooks reutilizables
│   └── styles/                 # Estilos globales y utilidades de Tailwind CSS
├── .env.example                # Plantilla de variables de entorno (Sin llaves reales)
├── .env.local                  # Variables de entorno privadas (IGNORADO EN GIT)
├── next.config.js              # Configuración de Next.js
└── package.json                # Dependencias y scripts de npm