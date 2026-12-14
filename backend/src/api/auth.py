import hmac

from flask import Blueprint, jsonify, request

from config import API_KEY

auth_bp = Blueprint("auth", __name__)


@auth_bp.get("/auth/status")
def estado_auth():
    """Indica al frontend si la API exige clave."""
    return jsonify({"requiere_clave": bool(API_KEY)})


@auth_bp.post("/auth/verify")
def verificar():
    datos = request.get_json(silent=True) or {}
    clave = str(datos.get("clave", ""))
    if not API_KEY:
        return jsonify({"valida": True})
    return jsonify({"valida": hmac.compare_digest(clave, API_KEY)})
