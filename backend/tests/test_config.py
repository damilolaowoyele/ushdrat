import os
from typing import Optional
import logging


logger = logging.getLogger()
basedir = os.path.abspath(os.path.dirname(__file__))

class TestConfig:

    def get_env_variable(name: str, default: Optional[str] = None) -> str:
        try:
            return os.environ[name]
        except KeyError:
            if default is not None:
                return default
            raise ValueError(f"Environment variable {name} not set")

    # SQLALCHEMY_DATABASE_URI = 'postgresql://data_hub:data_hub@db:5433/data_hub'
    
    from urllib.parse import quote_plus
    SQLALCHEMY_DATABASE_URI ="postgresql://other_user:%s@localhost:5432/data_hub" % quote_plus("welcome") 
    
    SECRET_KEY = get_env_variable('SECRET', default="8WoHInO02yvGgYUYWCLQAY0Giowa_ww628JoVow7kDE=") 

    TESTING = True

    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URI')\
        or 'sqlite:///' + os.path.join(basedir, 'test.db')
        
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    # PRESERVE_CONTEXT_ON_EXCEPTION = False
  