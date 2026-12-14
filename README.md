<p align="center">
  <img src="docs/glidepost-banner.png" alt="PosterBot Banner" width="100%" />
</p>

# 🤖 PosterBot v0.1.4

Sistema web Full-Stack portátil de automatización inteligente y programación de anuncios (auto-spam controlado) para **Telegram**. Diseñado para uso personal con un despliegue unificado mediante contenedores Docker.

---

## 🚀 Despliegue Portátil con un Solo Script (`run.sh`)

Para ejecutar **PosterBot** en tu máquina Linux de forma totalmente autónoma sin instalaciones complejas:

### 1. Requisitos previos
- Docker y Docker Compose instalados.

### 2. Iniciar PosterBot
```bash
./run.sh up
```
Esto levantará automáticamente el backend y el frontend. Accede a:
- **Panel Visual:** [http://localhost:3010](http://localhost:3010)
- **API Backend:** [http://localhost:5001/api/health](http://localhost:5001/api/health)

### 3. Otros comandos útiles
- Ver logs en tiempo real: `./run.sh logs`
- Reiniciar el sistema: `./run.sh restart`
- Detener PosterBot: `./run.sh down`

---

## ✨ Características Principales

1. **Panel Visual (Next.js):** Gestión de publicaciones, grupos, historial y ajustes de Telegram.
2. **Scheduler Persistente (Flask + APScheduler + SQLite):** Las tareas programadas sobreviven a reinicios y apagados.
3. **Autenticación Segura de Telegram (Userbot Telethon):** Inicio de sesión con código y soporte 2FA, persistido mediante `StringSession`.
4. **Bot de Control y Notificaciones:** Recibe alertas en tu chat personal de Telegram y controla el estado mediante comandos (`/estado`, `/tareas`).
5. **Protección Anti-Ban:** Retardos aleatorios configurables y límite de envíos por hora.

---

## 📦 Historial de Versiones (Commits)

- `feat v0.1.4`: empaquetado portátil con Docker Compose y script de control `run.sh`, cambio de marca a **PosterBot**, scheduler persistente en SQL y frontend Next.js App Router.
- `feat v0.1.3`: migración a backend Flask modular con SQLAlchemy y soporte Telethon `StringSession`.
- `fix v0.1.2`: corrección de cancelación de tareas y sanitización de subidas.
- `feat v0.1.1`: arquitectura inicial modular.
- `init v0.1.0`: versión inicial del bot.

---

## 🛡️ Licencia
Distribuido bajo la licencia MIT.
