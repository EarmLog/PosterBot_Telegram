from contextlib import contextmanager

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from config import DATABASE_URL

# SQLite necesita este flag para usarse desde múltiples hilos (scheduler + API)
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)


class Base(DeclarativeBase):
    pass


def init_db():
    """Crea las tablas si no existen."""
    import models  # noqa: F401  (registra los modelos en Base)

    Base.metadata.create_all(bind=engine)


@contextmanager
def sesion_db():
    """Context manager que garantiza commit/rollback y cierre de sesión."""
    db = SessionLocal()
    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()
