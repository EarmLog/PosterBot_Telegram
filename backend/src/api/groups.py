from flask import Blueprint, jsonify, request

from database import sesion_db
from models import Grupo

groups_bp = Blueprint("groups", __name__)


def _serializar(grupo: Grupo) -> dict:
    return {
        "id": grupo.id,
        "titulo": grupo.titulo,
        "destino": grupo.destino,
        "tipo": grupo.tipo,
        "activo": grupo.activo,
        "creado_en": grupo.creado_en.isoformat() if grupo.creado_en else None,
    }


@groups_bp.get("/groups")
def listar():
    with sesion_db() as db:
        grupos = db.query(Grupo).order_by(Grupo.titulo.asc()).all()
        return jsonify([_serializar(g) for g in grupos])


@groups_bp.post("/groups")
def crear():
    datos = request.get_json(silent=True) or {}
    destino = str(datos.get("destino", "")).strip()
    if not destino:
        return jsonify({"message": "El destino es obligatorio"}), 400

    with sesion_db() as db:
        existente = db.query(Grupo).filter_by(destino=destino).first()
        if existente:
            return jsonify({"message": "Ese destino ya existe"}), 409
        grupo = Grupo(
            titulo=str(datos.get("titulo", "")).strip() or destino,
            destino=destino,
            tipo=str(datos.get("tipo", "grupo")),
        )
        db.add(grupo)
        db.flush()
        return jsonify(_serializar(grupo)), 201


@groups_bp.put("/groups/<int:grupo_id>")
def actualizar(grupo_id):
    datos = request.get_json(silent=True) or {}
    with sesion_db() as db:
        grupo = db.get(Grupo, grupo_id)
        if not grupo:
            return jsonify({"message": "Grupo no encontrado"}), 404
        if "titulo" in datos:
            grupo.titulo = str(datos["titulo"]).strip()
        if "destino" in datos and datos["destino"]:
            grupo.destino = str(datos["destino"]).strip()
        if "activo" in datos:
            grupo.activo = bool(datos["activo"])
        return jsonify(_serializar(grupo))


@groups_bp.delete("/groups/<int:grupo_id>")
def eliminar(grupo_id):
    with sesion_db() as db:
        grupo = db.get(Grupo, grupo_id)
        if not grupo:
            return jsonify({"message": "Grupo no encontrado"}), 404
        db.delete(grupo)
    return jsonify({"message": "Grupo eliminado"})
