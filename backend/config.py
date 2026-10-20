import os
from typing import Optional
import logging
from dotenv import load_dotenv
from urllib.parse import quote_plus
from pathlib import Path
load_dotenv()

logger = logging.getLogger()
basedir = os.path.abspath(os.path.dirname(__file__))

class Config:
    # get the root path of the project
    # root = os.path.abspath(os.path.join(basedir, '..', '..', '..'))
    root = Path(__file__).parent
    PARQUET_PATH = f'{root}/app/vaults/default/'
    UPLOAD_PATH = f'{root}/app/uploads/'

    # PARQUET_PATH = f'app/vaults/default/'

    def get_env_variable(name: str, default: Optional[str] = None) -> str:
        try:
            return os.environ[name]
        except KeyError:
            if default is not None:
                return default
            raise ValueError(f"Environment variable {name} not set")


    APP_NAME = 'Unified Data Repository'
    APP_VERSION = '0.1.0'
    APP_DESCRIPTION = 'Unified Data Repository API'

    # API settings
    API_VERSION = '1'

    from urllib.parse import quote_plus

    FRONTEND_URL = get_env_variable('FRONTEND_URL', default="http://localhost:3000")
    # sample secret key, please change this in production

    SECRET_KEY = get_env_variable('SECRET_KEY', default="8WoHInO02yvGgYUYWCLQAY0Giowa_ww628JoVow7kDE=") 

    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URI')\
        or "postgresql://otheruser:%s@localhost:5432/data_hub1" % quote_plus("welcome")
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # email settings
    MAIL_SERVER = os.environ.get('MAIL_SERVER', '***********')
    MAIL_PORT = os.environ.get('MAIL_PORT', 465)
    MAIL_USE_TLS = os.environ.get('MAIL_USE_TLS', False)
    MAIL_USERNAME = get_env_variable('MAIL_USERNAME',default="")
    MAIL_PASSWORD = get_env_variable('MAIL_PASSWORD', default="")
    MAIL_USE_SSL = os.environ.get('MAIL_USE_SSL', True)
    MAIL_DEFAULT_SENDER = get_env_variable('MAIL_DEFAULT_SENDER', default="")


    ELASTICSEARCH_URL = get_env_variable('ELASTICSEARCH_URL', default="http://localhost:9200")


    CHART_THUMBNAIL_PATH = f'{root}/app/images/chart_thumbnails/'
    os.makedirs(CHART_THUMBNAIL_PATH, exist_ok=True)

    DASHBOARD_THUMBNAIL_PATH = f'{root}/app/images/dashboard_thumbnails/'
    os.makedirs(DASHBOARD_THUMBNAIL_PATH, exist_ok=True)


    CACHE_TYPE = 'RedisCache'
    CACHE_REDIS_URL = get_env_variable('CACHE_REDIS_URL', default="redis://localhost:6379/0")
    CACHE_DEFAULT_TIMEOUT = 300  # 5 minutes
    CACHE_KEY_PREFIX = 'apilytics_cache_'
    CACHE_REDIS_DB = 0
    CACHE_REDIS_HOST = get_env_variable('CACHE_REDIS_HOST', default="localhost")
    CACHE_REDIS_PORT = get_env_variable('CACHE_REDIS_PORT', default="6379")

    PROJECT_ROOT = os.path.abspath(os.path.dirname(__file__))

    # ETL logging configuration
    LOGGING_LEVEL = os.environ.get('ETL_LOG_LEVEL', 'INFO')
    LOGGING_FILE = os.path.join(PROJECT_ROOT, 'app','logs', 'etl_log.log')

    # ETL processing parameters
    PROCESSING_CHUNK_SIZE = 10000
    PROCESSING_MAX_RETRIES = 3
    PROCESSING_RETRY_DELAY = 5

    # Celery Configuration
    CELERY_BROKER_URL = os.environ.get('CELERY_BROKER_URL') or 'redis://localhost:6379/0'
    CELERY_RESULT_BACKEND = os.environ.get('CELERY_RESULT_BACKEND') or 'redis://localhost:6379/0'
    CELERY_TASK_TRACK_STARTED = True
    CELERY_TASK_SERIALIZER = 'json'
    CELERY_RESULT_SERIALIZER = 'json'
    CELERY_ACCEPT_CONTENT = ['json']
    CELERY_RESULT_EXPIRES = 3600
    CELERY_TIMEZONE = 'UTC'
    CELERY_ENABLE_UTC = True




  

  
