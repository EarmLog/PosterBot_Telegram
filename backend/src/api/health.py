from flask import Blueprint, jsonify
from sqlalchemy import text

from database import engine

health_bp = Blueprint("health", __name__)


@health_bp.get("/health")
def health():
    estado_db = "ok"
    try:
        with engine.connect() as conexion:
            conexion.execute(text("SELECT 1"))
    except Exception as e:  # noqa: BLE001
        estado_db = f"error: {e}"
    return jsonify({"status": "ok", "database": estado_db})
