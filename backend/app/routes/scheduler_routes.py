from flask import Blueprint, current_app, jsonify, request
from app.extensions import db
from app.models.scheduled_jobs import ScheduledJob, JobExecution


scheduler_bp = Blueprint(
    "scheduler",
    __name__,
    url_prefix="/api/v1/scheduler"
)


def get_scheduler_service():
    return current_app.extensions["scheduler_service"]


def serialize_job(job):
    scheduler_service = get_scheduler_service()

    scheduler_job = scheduler_service.scheduler.get_job(
        f"scheduled-{job.id}"
    )

    return {
        "id": job.id,
        "name": job.name,
        "task_name": job.task_name,
        "trigger_type": job.trigger_type,
        "schedule_config": job.schedule_config,
        "timezone": job.timezone,
        "enabled": job.enabled,
        "next_run_time": (
            scheduler_job.next_run_time.isoformat()
            if scheduler_job and scheduler_job.next_run_time
            else None
        )
    }


@scheduler_bp.get("/tasks")
def list_tasks():
    from app.scheduler.registry import task_registry

    return jsonify({
        "tasks": task_registry.list_tasks()
    })


@scheduler_bp.post("/jobs")
def create_job():
    data = request.get_json(silent=True) or {}

    required = [
        "name",
        "task_name",
        "trigger_type",
        "schedule_config"
    ]

    missing = [
        field for field in required
        if field not in data
    ]

    if missing:
        return jsonify({
            "error": "Missing required fields",
            "fields": missing
        }), 400

    try:
        job = get_scheduler_service().create_job(
            name=data["name"],
            task_name=data["task_name"],
            trigger_type=data["trigger_type"],
            schedule_config=data["schedule_config"],
            timezone_name=data.get("timezone", "UTC"),
            arguments=data.get("arguments", {})
        )

        return jsonify({
            "message": "Scheduled job created",
            "job": serialize_job(job)
        }), 201

    except ValueError as exc:
        return jsonify({
            "error": str(exc)
        }), 400

    except Exception:
        current_app.logger.exception(
            "Failed to create scheduled job"
        )

        return jsonify({
            "error": "Unable to create scheduled job"
        }), 500


@scheduler_bp.get("/jobs")
def list_jobs():
    jobs = ScheduledJob.query.order_by(
        ScheduledJob.created_at.desc()
    ).all()

    return jsonify({
        "jobs": [
            serialize_job(job)
            for job in jobs
        ]
    })


@scheduler_bp.get("/jobs/<int:job_id>/executions")
def list_executions(job_id):
    job = db.session.get(ScheduledJob, job_id)

    if not job:
        return jsonify({"error": "Job not found"}), 404

    executions = JobExecution.query.filter_by(
        scheduled_job_id=job_id
    ).order_by(
        JobExecution.id.desc()
    ).limit(100).all()

    return jsonify({
        "executions": [
            {
                "id": item.id,
                "status": item.status,
                "started_at": (
                    item.started_at.isoformat()
                    if item.started_at else None
                ),
                "finished_at": (
                    item.finished_at.isoformat()
                    if item.finished_at else None
                ),
                "error_message": item.error_message,
                "result": item.result
            }
            for item in executions
        ]
    })


@scheduler_bp.post("/jobs/<int:job_id>/pause")
def pause_job(job_id):
    service = get_scheduler_service()
    job = service.get_job(job_id)

    if not job:
        return jsonify({"error": "Job not found"}), 404

    service.pause_job(job_id)

    return jsonify({
        "message": "Job paused"
    })


@scheduler_bp.post("/jobs/<int:job_id>/resume")
def resume_job(job_id):
    service = get_scheduler_service()
    job = service.get_job(job_id)

    if not job or not job.enabled:
        return jsonify({
            "error": "Job not found or disabled"
        }), 404

    service.resume_job(job_id)

    return jsonify({
        "message": "Job resumed"
    })


@scheduler_bp.delete("/jobs/<int:job_id>")
def delete_job(job_id):
    service = get_scheduler_service()

    if not service.get_job(job_id):
        return jsonify({"error": "Job not found"}), 404

    service.delete_job(job_id)

    return jsonify({
        "message": "Job deleted"
    })