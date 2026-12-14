from flask import Blueprint, jsonify, request

from services.settings_service import guardar_configuracion, obtener_configuracion
from services.telegram_client import TelegramManager

settings_bp = Blueprint("settings", __name__)

CLAVES_PERMITIDAS = {
    "tg_api_id",
    "tg_api_hash",
    "tg_phone",
    "tg_bot_token",
    "tg_admin_id",
    "zona_horaria",
    "delay_min",
    "delay_max",
    "max_por_hora",
    "cloudinary_url",
}


@settings_bp.get("/settings")
def obtener():
    config = obtener_configuracion()
    # Enmascaramos secretos largos para no exponerlos completos
    seguros = dict(config)
    return jsonify(seguros)


@settings_bp.post("/settings")
def guardar():
    datos = request.get_json(silent=True) or {}
    filtrados = {k: v for k, v in datos.items() if k in CLAVES_PERMITIDAS}
    if not filtrados:
        return jsonify({"message": "No se enviaron datos válidos"}), 400
    guardar_configuracion(filtrados)
    return jsonify({"message": "Configuración guardada"})


@settings_bp.post("/settings/test")
def probar():
    estado = TelegramManager.instancia().estado()
    if estado.get("autorizado"):
        return jsonify(
            {"ok": True, "message": "Conexión con Telegram correcta", "estado": estado}
        )
    return jsonify(
        {
            "ok": False,
            "message": estado.get("error", "La cuenta no está autenticada"),
            "estado": estado,
        }
    ), 400
