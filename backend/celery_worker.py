from app import create_app
from app.extensions import celery

flask_app = create_app()
# celery.conf.update(flask_app.config)

import app.modules.dhis.tasks  # noqa: E402,F401