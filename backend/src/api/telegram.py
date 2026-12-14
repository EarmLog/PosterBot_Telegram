from flask import Blueprint, jsonify, request

from database import sesion_db
from models import TelegramAccount
from services.telegram_client import TelegramManager

telegram_bp = Blueprint("telegram", __name__)


def _cuenta_activa(db):
    return (
        db.query(TelegramAccount)
        .filter_by(activa=True)
        .order_by(TelegramAccount.id.desc())
        .first()
    )


@telegram_bp.get("/telegram/status")
def estado():
    with sesion_db() as db:
        cuenta = _cuenta_activa(db)
        tiene_sesion = bool(cuenta and cuenta.session_string)
        telefono = cuenta.phone if cuenta else ""
    info = TelegramManager.instancia().estado()
    info["tiene_sesion"] = tiene_sesion
    info["telefono"] = telefono
    return jsonify(info)


@telegram_bp.post("/telegram/send-code")
def enviar_codigo():
    datos = request.get_json(silent=True) or {}
    phone = str(datos.get("phone", "")).strip()
    api_id = str(datos.get("api_id", "")).strip()
    api_hash = str(datos.get("api_hash", "")).strip()
    if not all([phone, api_id, api_hash]):
        return jsonify({"message": "Teléfono, API ID y API Hash son obligatorios"}), 400
    try:
        resultado = TelegramManager.instancia().enviar_codigo(phone, api_id, api_hash)
        return jsonify(resultado)
    except Exception as e:  # noqa: BLE001
        return jsonify({"message": f"No se pudo enviar el código: {e}"}), 400


@telegram_bp.post("/telegram/sign-in")
def iniciar_sesion():
    datos = request.get_json(silent=True) or {}
    code = str(datos.get("code", "")).strip()
    password = datos.get("password") or None
    if not code:
        return jsonify({"message": "El código es obligatorio"}), 400
    try:
        resultado = TelegramManager.instancia().firmar_codigo(code, password)
    except Exception as e:  # noqa: BLE001
        return jsonify({"message": f"No se pudo iniciar sesión: {e}"}), 400

    if resultado.get("requiere_password"):
        return jsonify({"requiere_password": True, "message": "Se requiere contraseña 2FA"})

    with sesion_db() as db:
        cuenta = _cuenta_activa(db)
        if not cuenta:
            cuenta = TelegramAccount()
            db.add(cuenta)
        cuenta.phone = resultado["telefono"]
        cuenta.api_id = resultado["api_id"]
        cuenta.api_hash = resultado["api_hash"]
        cuenta.session_string = resultado["session_string"]
        cuenta.activa = True
        db.flush()
        db.refresh(cuenta)
        TelegramManager.instancia().cargar_cuenta(cuenta)

    return jsonify(
        {
            "ok": True,
            "message": "Sesión de Telegram iniciada",
            "usuario": resultado.get("usuario"),
            "nombre": resultado.get("nombre"),
        }
    )


@telegram_bp.post("/telegram/logout")
def cerrar_sesion():
    with sesion_db() as db:
        cuenta = _cuenta_activa(db)
        if cuenta:
            cuenta.session_string = ""
            cuenta.activa = False
    TelegramManager.instancia().cargar_cuenta(None)
    return jsonify({"message": "Sesión cerrada"})
