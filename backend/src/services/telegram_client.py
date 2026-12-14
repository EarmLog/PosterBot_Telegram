import asyncio
import os
import threading
from typing import Optional

from telethon import TelegramClient
from telethon.errors import SessionPasswordNeededError
from telethon.sessions import StringSession

from models import TelegramAccount


class TelegramManager:
    """Administra UN único cliente de Telethon reutilizable con StringSession.

    Vive en un hilo con su propio event loop para no chocar con Flask/APScheduler.
    """

    _instancia: Optional["TelegramManager"] = None

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._hilo = threading.Thread(target=self._correr_loop, daemon=True)
        self._hilo.start()
        self._client: Optional[TelegramClient] = None
        self._cuenta: Optional[TelegramAccount] = None
        self._pending_phone: Optional[str] = None
        self._pending_hash: Optional[str] = None
        self._pending_api: tuple = ("", "")
        self._send_lock = asyncio.Lock()

    @classmethod
    def instancia(cls) -> "TelegramManager":
        if cls._instancia is None:
            cls._instancia = TelegramManager()
        return cls._instancia

    def _correr_loop(self):
        asyncio.set_event_loop(self._loop)
        self._loop.run_forever()

    def _ejecutar(self, coro, timeout=90):
        futuro = asyncio.run_coroutine_threadsafe(coro, self._loop)
        return futuro.result(timeout)

    # ------------------------------------------------------------------
    # Cuenta / conexión
    # ------------------------------------------------------------------
    def cargar_cuenta(self, cuenta: Optional[TelegramAccount]):
        """Sincroniza la cuenta activa. Si cambió, reinicia el cliente."""
        self._cuenta = cuenta
        self._ejecutar(self._reset_cliente())

    async def _reset_cliente(self):
        if self._client is not None:
            try:
                await self._client.disconnect()
            except Exception:
                pass
        self._client = None

    async def _obtener_cliente(self) -> TelegramClient:
        if self._client is not None:
            return self._client
        if not self._cuenta or not self._cuenta.api_id:
            raise RuntimeError("No hay una cuenta de Telegram configurada")
        sesion = StringSession(self._cuenta.session_string or "")
        cliente = TelegramClient(
            sesion, int(self._cuenta.api_id), self._cuenta.api_hash
        )
        await cliente.connect()
        self._client = cliente
        return cliente

    async def _asegurar_autorizado(self, cliente: TelegramClient):
        if not await cliente.is_user_authorized():
            raise RuntimeError(
                "La cuenta de Telegram no está autenticada. Inicia sesión en Ajustes."
            )

    # ------------------------------------------------------------------
    # Login por código (userbot)
    # ------------------------------------------------------------------
    def enviar_codigo(self, phone: str, api_id: str, api_hash: str):
        return self._ejecutar(self._enviar_codigo(phone, api_id, api_hash))

    async def _enviar_codigo(self, phone: str, api_id: str, api_hash: str):
        await self._reset_cliente()
        cliente = TelegramClient(StringSession(), int(api_id), api_hash)
        await cliente.connect()
        enviado = await cliente.send_code_request(phone)
        self._client = cliente
        self._pending_phone = phone
        self._pending_hash = enviado.phone_code_hash
        self._pending_api = (api_id, api_hash)
        return {"enviado": True, "requiere_password": False}

    def firmar_codigo(self, code: str, password: Optional[str] = None):
        return self._ejecutar(self._firmar_codigo(code, password))

    async def _firmar_codigo(self, code: str, password: Optional[str]):
        if not self._client:
            raise RuntimeError("Primero solicita el código de verificación")
        try:
            await self._client.sign_in(
                phone=self._pending_phone,
                code=code,
                phone_code_hash=self._pending_hash,
            )
        except SessionPasswordNeededError:
            if not password:
                return {"requiere_password": True}
            await self._client.sign_in(password=password)

        session_string = self._client.session.save()
        me = await self._client.get_me()
        return {
            "requiere_password": False,
            "session_string": session_string,
            "telefono": self._pending_phone,
            "api_id": self._pending_api[0],
            "api_hash": self._pending_api[1],
            "usuario": getattr(me, "username", None),
            "nombre": getattr(me, "first_name", None),
        }

    # ------------------------------------------------------------------
    # Estado y envío
    # ------------------------------------------------------------------
    def estado(self):
        return self._ejecutar(self._estado())

    async def _estado(self):
        try:
            cliente = await self._obtener_cliente()
            autorizado = await cliente.is_user_authorized()
            me = await cliente.get_me() if autorizado else None
            return {
                "conectado": cliente.is_connected(),
                "autorizado": autorizado,
                "usuario": getattr(me, "username", None) if me else None,
                "nombre": getattr(me, "first_name", None) if me else None,
            }
        except Exception as e:  # noqa: BLE001
            return {"conectado": False, "autorizado": False, "error": str(e)}

    def enviar(self, destino: str, mensaje: str, imagen_path: Optional[str] = None):
        return self._ejecutar(self._enviar(destino, mensaje, imagen_path), timeout=120)

    async def _enviar(self, destino: str, mensaje: str, imagen_path: Optional[str]):
        async with self._send_lock:
            cliente = await self._obtener_cliente()
            await self._asegurar_autorizado(cliente)
            try:
                entidad = await cliente.get_input_entity(destino)
            except Exception:
                entidad = await cliente.get_input_entity(int(destino))

            if imagen_path and os.path.exists(imagen_path):
                await cliente.send_file(entidad, imagen_path, caption=mensaje)
            else:
                await cliente.send_message(entidad, mensaje)
            return True
