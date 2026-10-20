from datetime import datetime, timezone
from uuid import uuid4

from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.jobstores.sqlalchemy import SQLAlchemyJobStore
from apscheduler.executors.pool import ThreadPoolExecutor
from sqlalchemy import inspect
from app.extensions import db
from app.models.scheduled_jobs import ScheduledJob, JobExecution
from app.scheduler.registry import task_registry
from config import Config
from app.scheduler.executor import (
    configure_scheduler_executor,
    execute_scheduled_task,
)

class SchedulerService:

    def __init__(self, app):
        self.app = app

        configure_scheduler_executor(app)

        self.scheduler = BackgroundScheduler(
            jobstores={
                "default": SQLAlchemyJobStore(
                    url=Config.SQLALCHEMY_DATABASE_URI,
                    tablename="apscheduler_jobs"
                )
            },
            executors={
                "default": ThreadPoolExecutor(10)
            },
            job_defaults={
                "coalesce": True,
                "max_instances": 1,
                "misfire_grace_time": 60
            },
            timezone="UTC"
        )

    def start(self):
        """
        Start the scheduler and restore enabled jobs.
        """

        if self.scheduler.running:
            return

        self.scheduler.start()

        with self.app.app_context():
            # check it table exists before querying
            if not inspect(db.engine).has_table("scheduled_jobs"):
                self.app.logger.warning(
                    "scheduled_jobs table is missing; run database migrations before starting scheduled jobs"
                )
                return

            job_name = "Data Refresh [Daily]"
            task_name = "run_analytics_table"
            
            existing_job = ScheduledJob.query.filter_by(
                name=job_name,
                task_name=task_name,
            ).first()
    
            if existing_job is None:
                self.create_job(
                    name=job_name,
                    task_name=task_name,
                    trigger_type="cron",
                    schedule_config={"hour": 8, "minute": 0},
                    timezone_name="UTC",
                    arguments={},
                )


            jobs = ScheduledJob.query.filter_by(
                enabled=True
            ).all()

            for job in jobs:
                try:
                    self._register_job(job)
                except Exception:
                    self.app.logger.exception(
                        "Failed to restore scheduled job %s",
                        job.id
                    )

    def shutdown(self, wait=True):
        if self.scheduler.running:
            self.scheduler.shutdown(wait=wait)

    def _create_trigger(self, trigger_type, schedule_config, timezone):
        trigger_args = dict(schedule_config)
        trigger_args["timezone"] = timezone
        return self.scheduler._create_trigger(trigger_type, trigger_args)

    def create_job(
        self,
        name,
        task_name,
        trigger_type,
        schedule_config,
        timezone_name="UTC",
        arguments=None
    ):
        """
        Create and register a scheduled job.
        """

        # Validate the task before persisting anything.
        task_registry.get(task_name)

        arguments = arguments or {}

        if trigger_type not in {"date", "interval", "cron"}:
            raise ValueError("Unsupported trigger type")

        # Validate the trigger configuration before saving.
        trigger = self._create_trigger(
            trigger_type,
            schedule_config,
            timezone=timezone_name
        )

        job = ScheduledJob(
            name=name,
            task_name=task_name,
            trigger_type=trigger_type,
            schedule_config=schedule_config,
            timezone=timezone_name,
            enabled=True,
            arguments=arguments
        )

        db.session.add(job)
        db.session.flush()

        try:
            self._register_job(job, trigger=trigger)
            db.session.commit()

        except Exception:
            db.session.rollback()

            self.scheduler.remove_job(
                f"scheduled-{job.id}"
            ) if self.scheduler.get_job(
                f"scheduled-{job.id}"
            ) else None

            raise

        return job

    def _register_job(self, job, trigger=None):
        task_registry.get(job.task_name)

        job_id = f"scheduled-{job.id}"

        trigger = trigger or self._create_trigger(
            job.trigger_type,
            job.schedule_config,
            job.timezone,
        )

        self.scheduler.add_job(
            func= execute_scheduled_task,
            trigger=trigger,
            id=job_id,
            args=[
                job.id,
                job.task_name,
                job.arguments or {}
            ],
            replace_existing=True,
            name=job.name
        )


    def _execute_task(
        self,
        scheduled_job_id,
        task_name,
        arguments
    ):
        with self.app.app_context():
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

                result = task(**arguments)

                execution.status = "success"
                execution.result = (
                    result
                    if isinstance(result, dict)
                    else {"value": str(result)}
                )

            except Exception as exc:
                execution.status = "failed"
                execution.error_message = str(exc)

                self.app.logger.exception(
                    "Scheduled task failed"
                )

            finally:
                execution.finished_at = datetime.now(
                    timezone.utc
                )
                db.session.commit()
    
    def pause_job(self, job_id):
        self.scheduler.pause_job(
            f"scheduled-{job_id}"
        )

    def resume_job(self, job_id):
        self.scheduler.resume_job(
            f"scheduled-{job_id}"
        )

    def delete_job(self, job_id):
        scheduler_id = f"scheduled-{job_id}"

        if self.scheduler.get_job(scheduler_id):
            self.scheduler.remove_job(scheduler_id)

        job = db.session.get(ScheduledJob, job_id)

        if job:
            db.session.delete(job)
            db.session.commit()

    def get_job(self, job_id):
        return db.session.get(ScheduledJob, job_id)