from datetime import datetime, timezone

from app.extensions import db
from app.models.scheduled_jobs import ScheduledJob, JobExecution
from app.scheduler.registry import task_registry


_flask_app = None


def configure_scheduler_executor(app):
    """
    Register the Flask application for scheduled task execution.
    """
    global _flask_app
    _flask_app = app


def execute_scheduled_task(
    scheduled_job_id,
    task_name,
    arguments
):
    """
    Module-level APScheduler execution function.
    """

    if _flask_app is None:
        raise RuntimeError(
            "Scheduler executor has not been configured."
        )

    with _flask_app.app_context():

        execution = JobExecution(
            scheduled_job_id=scheduled_job_id,
            status="running",
            started_at=datetime.now(timezone.utc)
        )

        db.session.add(execution)
        db.session.commit()

        try:
            job = db.session.get(
                ScheduledJob,
                scheduled_job_id
            )

            if not job or not job.enabled:
                execution.status = "skipped"
                return

            task = task_registry.get(task_name)

            result = task(**(arguments or {}))

            execution.status = "success"

            execution.result = (
                result
                if isinstance(result, dict)
                else {"value": str(result)}
            )

        except Exception as exc:
            execution.status = "failed"
            execution.error_message = str(exc)

            _flask_app.logger.exception(
                "Scheduled task %s failed",
                scheduled_job_id
            )

        finally:
            execution.finished_at = datetime.now(timezone.utc)
            db.session.commit()