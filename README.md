<p align="center">
  <img src="docs/glidepost-banner.png" alt="GlidePost Banner" width="100%" />
</p>

# 🤖 GlidePost / TelegramBotAutoAnuncios v0.1.4

Sistema web Full-Stack de automatización inteligente y programación de anuncios (auto-spam controlado) para **Telegram**. Diseñado con una separación estricta entre el **Backend 24/7 (Flask + Telethon + APScheduler)** y el **Frontend Moderno (Next.js + Tailwind CSS)**.

---

## 🏛️ Arquitectura del Sistema

```text
┌─────────────────────────────┐           HTTPS / JSON           ┌────────────────────────────────┐
│  FRONTEND (Next.js App)     │  ──────────────────────────────  │  BACKEND API (Flask + Gunicorn) │
│  - Vercel / Local (3010)    │   Auth Bearer / Proxy / CORS     │  - Render / Local (5001)       │
│  - Tailwind CSS / Modales   │  ◄──────────────────────────────  │  - Telethon (Userbot & Bot API)│
└─────────────────────────────┘                                  └───────────────┬────────────────┘
                                                                                 │
                                                        ┌────────────────────────┼────────────────────────┐
                                                        ▼                        ▼                        ▼
                                                PostgreSQL / SQLite      Scheduler Persistente     Telegram API
                                                (Base de datos & Sesión) (APScheduler + SQLStore)  (Grupos, Canales, Chats)
```

---

## ✨ Características y Funcionalidades Principales

1. **Panel de Control Visual y Intuitivo (Next.js):**
   - Resumen en tiempo real de publicaciones activas, grupos registrados, envíos exitosos y fallidos.
   - Estado de conexión y autorización de la cuenta de Telegram.

2. **Gestión de Grupos y Canales Inteligente:**
   - Registro de destinos (`@usuario`, enlaces de invitación o IDs numéricos).
   - Devuelve datos detallados del grupo, estado activo/inactivo, tipo y fecha de registro.
   - Activación o desactivación rápida por grupo con un solo clic.

3. **Programador de Auto-Spam con Horarios Exactos:**
   - Define el intervalo exacto en horas (ej. cada 4h, 12h, 24h) o programa envíos recurrentes.
   - Cálculo automático de la **próxima ejecución** en tiempo real.
   - Opción de **"Enviar ahora"** en paralelo sin alterar la programación principal.
   - Botón de cancelación instantánea que detiene la tarea programada en el servidor.

4. **Vista Previa de Mensajes con Multimedia:**
   - Editor de contenido en tiempo real con simulación de burbuja de Telegram.
   - Adjunta imágenes (`.png`, `.jpg`, `.webp`) con validación de tamaño y formato.

5. **Ajustes y Autenticación Segura de Telegram:**
   - Configuración de credenciales (`API ID`, `API Hash`, `Teléfono`).
   - Inicio de sesión interactivo con recepción de código de verificación y soporte para **Contraseña 2FA**.
   - Verificación de estado y prueba de conexión en vivo.

6. **Bot de Telegram y Notificaciones (Opcional):**
   - Notificaciones automáticas al administrador por cada ciclo de publicación o error.
   - Comandos integrados vía Bot API (`/estado`, `/tareas`, `/ayuda`) para control remoto desde el móvil.

7. **Protección Anti-Ban:**
   - Retardos aleatorios configurables entre envíos (ej. 3 a 8 segundos).
   - Límite máximo de envíos por hora para evitar restricciones de Telegram.

---

## 🛠️ Tecnologías Utilizadas

- **Backend:** Python 3.13, Flask 3.0, SQLAlchemy 2.0, Telethon 1.37 (Userbot), APScheduler 3.10 (SQLAlchemyJobStore), Gunicorn, Requests.
- **Frontend:** Next.js 14 (App Router), React 18, Tailwind CSS 3, Lucide React (Iconos).
- **Base de Datos:** PostgreSQL (Producción en Render) / SQLite (Desarrollo local).
- **Contenedor y Despliegue:** Docker, Docker Compose, Render (Backend Web Service / Worker), Vercel (Frontend).

---

## 🚀 Guía de Inicio Rápido (Desarrollo Local)

### 1. Clonar y configurar entorno
```bash
git clone https://github.com/EarmLog/TelegramBotAutoAnuncios.git
cd TelegramBotAutoAnuncios
```

### 2. Levantar el Backend (Flask)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
export PYTHONPATH=src
export PORT=5001
python src/app.py
```
*(El backend correrá en `http://localhost:5001`)*

### 3. Levantar el Frontend (Next.js)
En otra terminal:
```bash
cd frontend
npm install
npm run dev -- -p 3010
```
*(El frontend correrá en `http://localhost:3010`)*

---

## 📦 Historial de Versiones y Commits (Convención Git)

El proyecto sigue estrictamente la nomenclatura estándar de commits con versionado:

- `feat v0.1.4`: implementación completa del panel visual en Next.js, scheduler persistente en SQL, bot de control y gestión avanzada de grupos y publicaciones con auto-spam programado.
- `feat v0.1.3`: migración del backend a Flask modular con SQLAlchemy y soporte para `StringSession` de Telethon.
- `fix v0.1.2`: corrección de la cancelación de tareas en el scheduler y sanitización de subidas de imágenes.
- `feat v0.1.1`: estructura inicial modular con arquitectura backend/frontend separada.
- `init v0.1.0`: commit inicial del bot de automatización.

---

## 🛡️ Licencia
Distribuido bajo la licencia MIT. Consulta `LICENSE` para más información.
