import os
import threading
import uuid

from flask import Blueprint, jsonify, request
from werkzeug.utils import secure_filename

from config import UPLOAD_FOLDER
from database import sesion_db
from models import Grupo, Publicacion, PublicacionDestino
from services.post_service import ejecutar_publicacion
from services.scheduler_service import cancelar_tarea, programar_intervalo

posts_bp = Blueprint("posts", __name__)

EXTENSIONES_PERMITIDAS = {"png", "jpg", "jpeg", "gif", "webp"}
TAMANO_MAXIMO = 10 * 1024 * 1024  # 10 MB


def _guardar_imagen(archivo):
    if not archivo or not archivo.filename:
        return ""
    nombre_seguro = secure_filename(archivo.filename)
    extension = nombre_seguro.rsplit(".", 1)[-1].lower() if "." in nombre_seguro else ""
    if extension not in EXTENSIONES_PERMITIDAS:
        raise ValueError("Formato de imagen no permitido")
    archivo.seek(0, os.SEEK_END)
    if archivo.tell() > TAMANO_MAXIMO:
        raise ValueError("La imagen supera los 10 MB")
    archivo.seek(0)
    nombre_final = f"{uuid.uuid4().hex}.{extension}"
    archivo.save(os.path.join(UPLOAD_FOLDER, nombre_final))
    return f"/uploads/{nombre_final}"


def _serializar(pub: Publicacion, destinos: list[Grupo], proxima=None) -> dict:
    return {
        "id": pub.id,
        "contenido": pub.contenido,
        "imagen_url": pub.imagen_url,
        "frecuencia_horas": pub.frecuencia_horas,
        "estado": pub.estado,
        "job_id": pub.job_id,
        "creada_en": pub.creada_en.isoformat() if pub.creada_en else None,
        "destinos": [{"id": g.id, "titulo": g.titulo, "destino": g.destino} for g in destinos],
        "proxima_ejecucion": proxima,
    }


def _destinos_de(db, pub_id):
    filas = db.query(PublicacionDestino).filter_by(publicacion_id=pub_id).all()
    grupos = []
    for fila in filas:
        grupo = db.get(Grupo, fila.grupo_id)
        if grupo:
            grupos.append(grupo)
    return grupos


@posts_bp.get("/posts")
def listar():
    with sesion_db() as db:
        pubs = db.query(Publicacion).order_by(Publicacion.id.desc()).all()
        resultado = [_serializar(p, _destinos_de(db, p.id)) for p in pubs]

    # Adjuntamos la próxima ejecución real desde el scheduler
    try:
        from services.scheduler_service import listar_tareas

        mapa = {t["job_id"]: t["proxima_ejecucion"] for t in listar_tareas()}
        for item in resultado:
            item["proxima_ejecucion"] = mapa.get(item["job_id"])
    except Exception:  # noqa: BLE001
        pass
    return jsonify(resultado)


@posts_bp.post("/posts")
def crear():
    contenido = (request.form.get("contenido") or "").strip()
    grupo_ids_raw = request.form.get("grupo_ids") or ""
    frecuencia = float(request.form.get("frecuencia_horas") or 0)
    enviar_ahora = request.form.get("enviar_ahora") in ("true", "1", "on", "True")

    grupo_ids = [int(g) for g in grupo_ids_raw.split(",") if g.strip().isdigit()]
    if not contenido:
        return jsonify({"message": "El contenido es obligatorio"}), 400
    if not grupo_ids:
        return jsonify({"message": "Selecciona al menos un grupo"}), 400
    if frecuencia <= 0 and not enviar_ahora:
        return jsonify({"message": "Indica un intervalo o marca 'enviar ahora'"}), 400

    try:
        imagen_url = _guardar_imagen(request.files.get("imagen"))
    except ValueError as e:
        return jsonify({"message": str(e)}), 400

    with sesion_db() as db:
        grupos = db.query(Grupo).filter(Grupo.id.in_(grupo_ids)).all()
        if not grupos:
            return jsonify({"message": "Los grupos seleccionados no existen"}), 400

        pub = Publicacion(
            contenido=contenido,
            imagen_url=imagen_url,
            frecuencia_horas=frecuencia,
            enviar_ahora=enviar_ahora,
            estado="programada",
        )
        db.add(pub)
        db.flush()
        for grupo in grupos:
            db.add(PublicacionDestino(publicacion_id=pub.id, grupo_id=grupo.id))
        pub_id = pub.id

    # Programar fuera de la sesión
    if frecuencia > 0:
        job_id = f"pub_{pub_id}"
        try:
            programar_intervalo(ejecutar_publicacion, [pub_id], frecuencia, job_id)
            with sesion_db() as db:
                pub = db.get(Publicacion, pub_id)
                pub.job_id = job_id
                pub.estado = "activa"
        except Exception as e:  # noqa: BLE001
            with sesion_db() as db:
                pub = db.get(Publicacion, pub_id)
                pub.estado = "error"
                pub.job_id = ""
            return jsonify({"message": f"No se pudo programar: {e}"}), 500

    if enviar_ahora:
        threading.Thread(target=ejecutar_publicacion, args=(pub_id,), daemon=True).start()
        if frecuencia <= 0:
            with sesion_db() as db:
                db.get(Publicacion, pub_id).estado = "enviada"

    with sesion_db() as db:
        pub = db.get(Publicacion, pub_id)
        destinos = _destinos_de(db, pub_id)
        return jsonify(_serializar(pub, destinos)), 201


@posts_bp.post("/posts/<int:pub_id>/send-now")
def enviar_ahora(pub_id):
    with sesion_db() as db:
        if not db.get(Publicacion, pub_id):
            return jsonify({"message": "Publicación no encontrada"}), 404
    threading.Thread(target=ejecutar_publicacion, args=(pub_id,), daemon=True).start()
    return jsonify({"message": "Envío iniciado"})


@posts_bp.post("/posts/<int:pub_id>/cancel")
def cancelar(pub_id):
    with sesion_db() as db:
        pub = db.get(Publicacion, pub_id)
        if not pub:
            return jsonify({"message": "Publicación no encontrada"}), 404
        if pub.job_id:
            cancelar_tarea(pub.job_id)
        pub.estado = "cancelada"
        pub.job_id = ""
    return jsonify({"message": "Publicación cancelada"})


@posts_bp.delete("/posts/<int:pub_id>")
def eliminar(pub_id):
    with sesion_db() as db:
        pub = db.get(Publicacion, pub_id)
        if not pub:
            return jsonify({"message": "Publicación no encontrada"}), 404
        if pub.job_id:
            cancelar_tarea(pub.job_id)
        db.query(PublicacionDestino).filter_by(publicacion_id=pub_id).delete()
        db.delete(pub)
    return jsonify({"message": "Publicación eliminada"})
