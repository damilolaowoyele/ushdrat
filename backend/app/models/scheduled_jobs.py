from datetime import datetime, timezone
from app.extensions import db


class ScheduledJob(db.Model):
    __tablename__ = "scheduled_jobs"

    id = db.Column(db.Integer, primary_key=True)

    name = db.Column(
        db.String(150),
        nullable=False
    )

    task_name = db.Column(
        db.String(150),
        nullable=False,
        index=True
    )

    trigger_type = db.Column(
        db.String(20),
        nullable=False
    )

    schedule_config = db.Column(
        db.JSON,
        nullable=False
    )

    enabled = db.Column(
        db.Boolean,
        nullable=False,
        default=True
    )

    timezone = db.Column(
        db.String(64),
        nullable=False,
        default="UTC"
    )

    next_run_time = db.Column(
        db.DateTime(timezone=True),
        nullable=True
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc)
    )

    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc)
    )

    arguments = db.Column(
        db.JSON,
        nullable=False,
        default=dict
    )


class JobExecution(db.Model):
    __tablename__ = "job_executions"

    id = db.Column(db.Integer, primary_key=True)

    scheduled_job_id = db.Column(
        db.Integer,
        db.ForeignKey("scheduled_jobs.id"),
        nullable=False,
        index=True
    )

    status = db.Column(
        db.String(20),
        nullable=False,
        default="pending"
    )

    started_at = db.Column(
        db.DateTime(timezone=True),
        nullable=True
    )

    finished_at = db.Column(
        db.DateTime(timezone=True),
        nullable=True
    )

    error_message = db.Column(
        db.Text,
        nullable=True
    )

    result = db.Column(
        db.JSON,
        nullable=True
    )

    scheduled_job = db.relationship(
        "ScheduledJob",
        backref=db.backref(
            "executions",
            lazy="dynamic"
        )
    )