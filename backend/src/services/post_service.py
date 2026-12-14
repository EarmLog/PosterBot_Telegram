import logging
import os
import random
import time

from config import (
    DELAY_MAX_SEGUNDOS,
    DELAY_MIN_SEGUNDOS,
    MAX_ENVIOS_POR_HORA,
    UPLOAD_FOLDER,
)
from database import sesion_db
from models import Grupo, LogEntrega, Publicacion, PublicacionDestino
from services.telegram_client import TelegramManager

logger = logging.getLogger(__name__)

# Control simple de límite de envíos por hora (anti-ban)
_envios_recientes: list[float] = []


def _puede_enviar() -> bool:
    ahora = time.time()
    global _envios_recientes
    _envios_recientes = [t for t in _envios_recientes if ahora - t < 3600]
    return len(_envios_recientes) < MAX_ENVIOS_POR_HORA


def _resolver_imagen(imagen_url: str):
    if not imagen_url:
        return None
    nombre = os.path.basename(imagen_url)
    ruta = os.path.join(UPLOAD_FOLDER, nombre)
    return ruta if os.path.exists(ruta) else None


def ejecutar_publicacion(publicacion_id: int):
    """Tarea ejecutada por el scheduler (o al pulsar 'Enviar ahora')."""
    with sesion_db() as db:
        publicacion = db.get(Publicacion, publicacion_id)
        if not publicacion:
            return
        contenido = publicacion.contenido
        imagen_path = _resolver_imagen(publicacion.imagen_url)
        destinos = []
        for pd in db.query(PublicacionDestino).filter_by(publicacion_id=publicacion_id):
            grupo = db.get(Grupo, pd.grupo_id)
            if grupo and grupo.activo:
                destinos.append(grupo.destino)

    manager = TelegramManager.instancia()
    resultados = []

    for destino in destinos:
        if not _puede_enviar():
            _registrar(publicacion_id, destino, "Omitido", "Límite por hora alcanzado")
            resultados.append((destino, False))
            continue
        try:
            espera = random.uniform(DELAY_MIN_SEGUNDOS, DELAY_MAX_SEGUNDOS)
            logger.info("Esperando %.1fs antes de enviar a %s", espera, destino)
            time.sleep(espera)
            manager.enviar(destino, contenido, imagen_path)
            _envios_recientes.append(time.time())
            _registrar(publicacion_id, destino, "Éxito", "")
            resultados.append((destino, True))
        except Exception as e:  # noqa: BLE001
            logger.warning("Error enviando a %s: %s", destino, e)
            _registrar(publicacion_id, destino, "Error", str(e))
            resultados.append((destino, False))

    exitos = sum(1 for _, ok in resultados if ok)
    if resultados:
        try:
            from services.bot_service import notificar

            notificar(
                f"📢 Publicación #{publicacion_id}: {exitos}/{len(resultados)} envíos correctos."
            )
        except Exception:  # noqa: BLE001
            pass


def _registrar(publicacion_id: int, destino: str, estado: str, detalle: str):
    with sesion_db() as db:
        db.add(
            LogEntrega(
                publicacion_id=publicacion_id,
                destino=destino,
                estado=estado,
                detalle=detalle or "",
            )
        )
