import logging
from typing import Optional

from apscheduler.jobstores.sqlalchemy import SQLAlchemyJobStore
from apscheduler.schedulers.background import BackgroundScheduler

from config import TIMEZONE
from database import engine

logger = logging.getLogger(__name__)
_scheduler: Optional[BackgroundScheduler] = None


def obtener_scheduler() -> BackgroundScheduler:
    """Scheduler persistente: las tareas sobreviven a reinicios de Render."""
    global _scheduler
    if _scheduler is None:
        jobstores = {"default": SQLAlchemyJobStore(engine=engine)}
        _scheduler = BackgroundScheduler(jobstores=jobstores, timezone=TIMEZONE)
        _scheduler.start()
        logger.info("Scheduler iniciado con persistencia SQL.")
    return _scheduler


def programar_intervalo(func, args: list, horas: float, job_id: str) -> str:
    obtener_scheduler().add_job(
        func,
        "interval",
        hours=float(horas),
        args=args,
        id=job_id,
        replace_existing=True,
        max_instances=1,
        coalesce=True,
    )
    return job_id


def cancelar_tarea(job_id: str) -> bool:
    try:
        obtener_scheduler().remove_job(job_id)
        return True
    except Exception:  # noqa: BLE001
        return False


def listar_tareas() -> list:
    tareas = []
    for job in obtener_scheduler().get_jobs():
        tareas.append(
            {
                "job_id": job.id,
                "proxima_ejecucion": job.next_run_time.isoformat()
                if job.next_run_time
                else None,
            }
        )
    return tareas
