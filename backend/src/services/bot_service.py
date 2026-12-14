import logging
import threading
import time

import requests

from config import ADMIN_TELEGRAM_ID, TELEGRAM_BOT_TOKEN

logger = logging.getLogger(__name__)
_API = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}"
_iniciado = False


def _configurado() -> bool:
    return bool(TELEGRAM_BOT_TOKEN and ADMIN_TELEGRAM_ID)


def notificar(texto: str) -> bool:
    """Envía una notificación al administrador por el bot (si está configurado)."""
    if not _configurado():
        return False
    try:
        resp = requests.post(
            f"{_API}/sendMessage",
            json={"chat_id": ADMIN_TELEGRAM_ID, "text": texto, "parse_mode": "HTML"},
            timeout=10,
        )
        return resp.ok
    except Exception as e:  # noqa: BLE001
        logger.warning("No se pudo notificar por bot: %s", e)
        return False


def _responder(chat_id, texto):
    try:
        requests.post(
            f"{_API}/sendMessage",
            json={"chat_id": chat_id, "text": texto, "parse_mode": "HTML"},
            timeout=10,
        )
    except Exception:  # noqa: BLE001
        pass


def _procesar_comando(texto: str) -> str:
    comando = texto.strip().split()[0].lower() if texto.strip() else ""
    if comando in ("/start", "/ayuda", "/help"):
        return (
            "<b>GlidePost Bot</b>\n"
            "Comandos disponibles:\n"
            "/estado · Estado de Telegram y tareas activas\n"
            "/tareas · Próximas publicaciones programadas\n"
            "/ayuda · Este mensaje"
        )
    if comando == "/estado":
        try:
            from services.telegram_client import TelegramManager

            estado = TelegramManager.instancia().estado()
            texto_estado = (
                f"Telegram: {'conectado' if estado.get('conectado') else 'desconectado'} · "
                f"auth: {'sí' if estado.get('autorizado') else 'no'}"
            )
        except Exception as e:  # noqa: BLE001
            texto_estado = f"Telegram: error ({e})"
        try:
            from services.scheduler_service import listar_tareas

            activas = len(listar_tareas())
        except Exception:  # noqa: BLE001
            activas = 0
        return f"📊 {texto_estado}\n🗓️ Tareas activas: {activas}"
    if comando == "/tareas":
        try:
            from services.scheduler_service import listar_tareas

            tareas = listar_tareas()
            if not tareas:
                return "No hay publicaciones programadas."
            lineas = [
                f"• {t['job_id']} → {t['proxima_ejecucion']}" for t in tareas[:15]
            ]
            return "🗓️ Próximas publicaciones:\n" + "\n".join(lineas)
        except Exception as e:  # noqa: BLE001
            return f"Error al listar tareas: {e}"
    return "Comando no reconocido. Usa /ayuda."


def _bucle_polling():
    offset = None
    while True:
        try:
            params = {"timeout": 30}
            if offset:
                params["offset"] = offset
            resp = requests.get(f"{_API}/getUpdates", params=params, timeout=40)
            if not resp.ok:
                time.sleep(5)
                continue
            for update in resp.json().get("result", []):
                offset = update["update_id"] + 1
                mensaje = update.get("message") or {}
                texto = mensaje.get("text", "")
                chat_id = mensaje.get("chat", {}).get("id")
                if texto.startswith("/") and str(chat_id) == str(ADMIN_TELEGRAM_ID):
                    _responder(chat_id, _procesar_comando(texto))
        except Exception as e:  # noqa: BLE001
            logger.debug("Polling bot: %s", e)
            time.sleep(5)


def iniciar_bot():
    """Arranca el bucle de comandos del bot en segundo plano (si está configurado)."""
    global _iniciado
    if _iniciado or not _configurado():
        return
    _iniciado = True
    threading.Thread(target=_bucle_polling, daemon=True).start()
    logger.info("Bot de control iniciado en modo polling.")
