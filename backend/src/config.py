import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Carga .env local si existe (en producción se usan variables de entorno de Render)
try:
    from dotenv import load_dotenv

    load_dotenv(os.path.join(BASE_DIR, ".env"))
except Exception:
    pass


def _normalizar_database_url(url: str) -> str:
    """Render entrega URLs 'postgres://' que SQLAlchemy no acepta tal cual."""
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql://", 1)
    return url


DATABASE_URL = _normalizar_database_url(
    os.getenv("DATABASE_URL", f"sqlite:///{os.path.join(BASE_DIR, 'GlidePost.db')}")
)

# Origen(es) permitidos para el frontend (separados por coma)
CORS_ORIGINS = [
    origen.strip()
    for origen in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000,http://localhost:3010,http://127.0.0.1:3010",
    ).split(",")
    if origen.strip()
]

# Si se define API_KEY, todas las rutas /api (salvo /health) exigirán Bearer token.
API_KEY = os.getenv("API_KEY", "").strip()

# Bot de control/notificaciones (opcional)
TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
ADMIN_TELEGRAM_ID = os.getenv("ADMIN_TELEGRAM_ID", "").strip()

# Zona horaria del scheduler
TIMEZONE = os.getenv("TIMEZONE", "America/Caracas")

# Límites anti-ban
MAX_ENVIOS_POR_HORA = int(os.getenv("MAX_ENVIOS_POR_HORA", "20"))
DELAY_MIN_SEGUNDOS = float(os.getenv("DELAY_MIN_SEGUNDOS", "3"))
DELAY_MAX_SEGUNDOS = float(os.getenv("DELAY_MAX_SEGUNDOS", "8"))
