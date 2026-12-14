from flask import Blueprint, jsonify, request

from database import sesion_db
from models import LogEntrega

logs_bp = Blueprint("logs", __name__)


@logs_bp.get("/logs")
def listar():
    limite = min(int(request.args.get("limit", 100)), 500)
    with sesion_db() as db:
        filas = (
            db.query(LogEntrega)
            .order_by(LogEntrega.id.desc())
            .limit(limite)
            .all()
        )
        return jsonify(
            [
                {
                    "id": f.id,
                    "publicacion_id": f.publicacion_id,
                    "destino": f.destino,
                    "estado": f.estado,
                    "detalle": f.detalle,
                    "creado_en": f.creado_en.isoformat() if f.creado_en else None,
                }
                for f in filas
            ]
        )
