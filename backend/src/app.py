import hmac
import logging
import os
import sys

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

from api import registrar_blueprints
from config import API_KEY, CORS_ORIGINS, UPLOAD_FOLDER
from database import init_db, sesion_db
from models import TelegramAccount

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger(__name__)


def crear_app():
    app = Flask(__name__)
    app.config["MAX_CONTENT_LENGTH"] = 12 * 1024 * 1024  # 12 MB
    CORS(app, resources={r"/api/*": {"origins": CORS_ORIGINS}})

    init_db()
    registrar_blueprints(app)
    _cargar_cuenta_telegram()
    _arrancar_servicios()

    @app.before_request
    def verificar_clave():
        if not API_KEY or not request.path.startswith("/api"):
            return None
        if request.path in ("/api/health", "/api/auth/status", "/api/auth/verify"):
            return None
        cabecera = request.headers.get("Authorization", "")
        token = cabecera[7:] if cabecera.startswith("Bearer ") else ""
        if not hmac.compare_digest(token, API_KEY):
            return jsonify({"message": "No autorizado"}), 401
        return None

    @app.get("/uploads/<path:nombre>")
    def servir_upload(nombre):
        return send_from_directory(UPLOAD_FOLDER, nombre)

    @app.errorhandler(Exception)
    def manejar_error(error):  # noqa: BLE001
        logger.exception("Error no controlado")
        codigo = getattr(error, "code", 500) if isinstance(getattr(error, "code", None), int) else 500
        return jsonify({"message": str(error)}), codigo

    return app


def _cargar_cuenta_telegram():
    try:
        with sesion_db() as db:
            cuenta = (
                db.query(TelegramAccount)
                .filter_by(activa=True)
                .order_by(TelegramAccount.id.desc())
                .first()
            )
            if cuenta and cuenta.session_string:
                from services.telegram_client import TelegramManager

                TelegramManager.instancia().cargar_cuenta(cuenta)
                logger.info("Cuenta de Telegram cargada (sesión persistente).")
    except Exception as e:  # noqa: BLE001
        logger.warning("No se pudo cargar la cuenta de Telegram: %s", e)


def _arrancar_servicios():
    if os.getenv("ENABLE_BACKGROUND", "true").lower() in ("1", "true", "yes"):
        try:
            from services.scheduler_service import obtener_scheduler

            obtener_scheduler()
        except Exception as e:  # noqa: BLE001
            logger.warning("No se pudo iniciar el scheduler: %s", e)
        try:
            from services.bot_service import iniciar_bot

            iniciar_bot()
        except Exception as e:  # noqa: BLE001
            logger.warning("No se pudo iniciar el bot: %s", e)


app = crear_app()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=False)
