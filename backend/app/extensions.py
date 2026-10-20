from config import Config
from flask_sqlalchemy import SQLAlchemy
from flask_mail import Mail
from flask_login import LoginManager
from flask_caching import Cache
from celery import Celery

db = SQLAlchemy()
mail = Mail()
login_manager = LoginManager()
cache = Cache()


def make_celery(app=None):
    """Create and configure Celery instance"""
    celery = Celery(
        app.import_name if app else 'data_hub',
        backend=app.config['CELERY_RESULT_BACKEND'] if app else 'redis://localhost:6379/0',
        broker=app.config['CELERY_BROKER_URL'] if app else 'redis://localhost:6379/0'
    )
    
    if app:
        # Update configuration from Flask app
        celery.conf.update(app.config)
        
        # Create task context
        class ContextTask(celery.Task):
            """Make celery tasks work with Flask app context."""
            def __call__(self, *args, **kwargs):
                with app.app_context():
                    return self.run(*args, **kwargs)
        
        celery.Task = ContextTask
    
    return celery

# Global celery instance
celery = make_celery()