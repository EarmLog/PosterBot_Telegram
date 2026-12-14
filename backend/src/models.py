from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


class Setting(Base):
    __tablename__ = "settings"

    key: Mapped[str] = mapped_column(String(120), primary_key=True)
    value: Mapped[str] = mapped_column(Text, default="")


class TelegramAccount(Base):
    __tablename__ = "telegram_accounts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    phone: Mapped[str] = mapped_column(String(40), default="")
    api_id: Mapped[str] = mapped_column(String(40), default="")
    api_hash: Mapped[str] = mapped_column(String(120), default="")
    session_string: Mapped[str] = mapped_column(Text, default="")
    activa: Mapped[bool] = mapped_column(Boolean, default=True)
    creada_en: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class Grupo(Base):
    __tablename__ = "grupos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    titulo: Mapped[str] = mapped_column(String(160), default="")
    destino: Mapped[str] = mapped_column(String(160), unique=True)  # @usuario, invite o id
    tipo: Mapped[str] = mapped_column(String(40), default="grupo")
    activo: Mapped[bool] = mapped_column(Boolean, default=True)
    creado_en: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class Publicacion(Base):
    __tablename__ = "publicaciones"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    contenido: Mapped[str] = mapped_column(Text, default="")
    imagen_url: Mapped[str] = mapped_column(String(400), default="")
    frecuencia_horas: Mapped[float] = mapped_column(Float, default=0)
    enviar_ahora: Mapped[bool] = mapped_column(Boolean, default=False)
    estado: Mapped[str] = mapped_column(String(30), default="programada")
    job_id: Mapped[str] = mapped_column(String(80), default="")
    creada_en: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    destinos: Mapped[list["PublicacionDestino"]] = relationship(
        back_populates="publicacion", cascade="all, delete-orphan"
    )


class PublicacionDestino(Base):
    __tablename__ = "publicacion_destinos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    publicacion_id: Mapped[int] = mapped_column(ForeignKey("publicaciones.id"))
    grupo_id: Mapped[int] = mapped_column(ForeignKey("grupos.id"))
    estado: Mapped[str] = mapped_column(String(30), default="pendiente")

    publicacion: Mapped[Publicacion] = relationship(back_populates="destinos")


class LogEntrega(Base):
    __tablename__ = "logs_entrega"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    publicacion_id: Mapped[int] = mapped_column(Integer, default=0)
    destino: Mapped[str] = mapped_column(String(160), default="")
    estado: Mapped[str] = mapped_column(String(30), default="")
    detalle: Mapped[str] = mapped_column(Text, default="")
    creado_en: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
