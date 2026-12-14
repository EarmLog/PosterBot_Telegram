from flask import Blueprint, jsonify

from database import sesion_db
from models import Grupo, LogEntrega, Publicacion
from services.scheduler_service import listar_tareas

stats_bp = Blueprint("stats", __name__)


@stats_bp.get("/stats")
def resumen():
    with sesion_db() as db:
        total_publicaciones = db.query(Publicacion).count()
        activas = (
            db.query(Publicacion).filter(Publicacion.estado == "activa").count()
        )
        total_grupos = db.query(Grupo).filter(Grupo.activo.is_(True)).count()
        exitos = db.query(LogEntrega).filter(LogEntrega.estado == "Éxito").count()
        errores = db.query(LogEntrega).filter(LogEntrega.estado == "Error").count()

    return jsonify(
        {
            "publicaciones_totales": total_publicaciones,
            "publicaciones_activas": activas,
            "grupos_activos": total_grupos,
            "envios_exitosos": exitos,
            "envios_fallidos": errores,
            "tareas_programadas": len(listar_tareas()),
        }
    )
