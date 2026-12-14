from database import sesion_db
from models import Setting


def obtener_configuracion() -> dict:
    with sesion_db() as db:
        return {fila.key: fila.value for fila in db.query(Setting).all()}


def guardar_configuracion(datos: dict) -> None:
    with sesion_db() as db:
        for clave, valor in datos.items():
            if valor is None:
                continue
            fila = db.get(Setting, clave)
            if fila:
                fila.value = str(valor)
            else:
                db.add(Setting(key=clave, value=str(valor)))


def obtener_valor(clave: str, defecto: str = "") -> str:
    with sesion_db() as db:
        fila = db.get(Setting, clave)
        return fila.value if fila else defecto
