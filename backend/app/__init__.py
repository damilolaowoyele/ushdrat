import json
import uuid
from app.commons.search_repository import ALL_INDICES
from flask import Flask, app, send_from_directory
from app.scheduler.service import SchedulerService
from config import Config
import secrets
# from flask_swagger_ui import get_swaggerui_blueprint
from flask_migrate import Migrate
from flask_restful import Api
from flask import Blueprint, request, jsonify
from app.commons.resource import BaseResource
from flask_login import LoginManager, login_user, login_required, logout_user
from app.models.core import User, Roles, UserRoles, UserTokens, LoginAttempts
from flask_cors import CORS
# from flask_jwt_extended import create_access_token, jwt_required, JWTManager
from functools import wraps
from datetime import datetime, timedelta
from app.commons.route import token_required
from authlib.integrations.flask_client import OAuth
from app.extensions import  cache, celery, make_celery
import os
from app.commons.encoders import CustomJSONEncoder, CustomJSONProvider
import app.scheduler.task
from app.models.scheduled_jobs import ScheduledJob

migrate = Migrate()


def create_app(config_class=Config):
    """
    Create a Flask application instance with the specified configuration class.
    """
    # Initialize Sentry for error tracking

    frontend_build_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../frontend/build'))
    
    backend_static_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), 'static'))

    app = Flask(__name__, static_folder=frontend_build_dir, static_url_path='')

    CORS(app, supports_credentials=True, origins=["http://localhost", "http://localhost:3000"]) # Adjust origin as needed
    app.config.from_object(config_class)

    
        # Initialize scheduler
    scheduler_service = SchedulerService(app)

    app.extensions["scheduler_service"] = scheduler_service

    # app.json_encoder = CustomJSONEncoder
    app.json_provider_class = CustomJSONProvider

    cache.init_app(app)
    # jwt = JWTManager(app)

    db_migrate(app)
    register_extensions(app)

    api = Api(app)
    api_bp = Blueprint('api', __name__)
    api.init_app(api_bp)
    register_blueprints(app)
    register_cli(app)

   

    with app.app_context():
        scheduler_service.start()

        # check it a job exists and then add it if not
        
       

    # Initialize Celery
    # celery.conf.update(app.config)
    # make_celery(app)

    celery.conf.update(
        broker_url=app.config["CELERY_BROKER_URL"],
        result_backend=app.config["CELERY_RESULT_BACKEND"],
        task_track_started=app.config["CELERY_TASK_TRACK_STARTED"],
        task_serializer=app.config["CELERY_TASK_SERIALIZER"],
        result_serializer=app.config["CELERY_RESULT_SERIALIZER"],
        accept_content=app.config["CELERY_ACCEPT_CONTENT"],
        result_expires=app.config["CELERY_RESULT_EXPIRES"],
        timezone=app.config["CELERY_TIMEZONE"],
        enable_utc=app.config["CELERY_ENABLE_UTC"],
    )

    return app


def register_extensions(app):

    from app.extensions import db,mail,login_manager
    db.init_app(app)
    mail.init_app(app)
    login_manager.init_app(app)




def db_migrate(app):
    from app.extensions import db
    migrate.init_app(app, db)


def register_cli(app):
    from app.commons.cli import create_demo_user, drop_all_tables, create_metadata

    from app.commons.cli import create_demo_user, drop_all_tables, create_metadata, create_default_folders, load_lookup_data, load_period_types,load_organisation_unit_metadata, load_organisation_mappings
    
    app.cli.add_command(create_demo_user)
    app.cli.add_command(drop_all_tables)
    app.cli.add_command(create_metadata)
    app.cli.add_command(create_default_folders)
    app.cli.add_command(load_lookup_data)
    app.cli.add_command(load_period_types)
    app.cli.add_command(load_organisation_unit_metadata)
    app.cli.add_command(load_organisation_mappings)


def register_blueprints(app):
    core_blueprint = Blueprint('core', __name__)
    # app.register_blueprint(core_blueprint)
    api = Api(core_blueprint)

    from app.views.core import UserResource, RolesResource, UserRolesResource, UserTokensResource, LoginAttemptsResource, TeamResource, TeamUserResource, CustomRoleResource, TeamUserInviteResource, FolderCategoryResource, FolderItemResource, OrganisationResource, OrganisationUserResource, AppLookupResource
    from app.views.workspace import WorkspaceResource

    api.add_resource(UserResource, '/users', '/users/<int:id>') # add the resources to the api
    api.add_resource(RolesResource, '/roles', '/roles/<int:id>') # add the resources to the api
    api.add_resource(UserRolesResource, '/user_roles', '/user_roles/<int:id>') # add the resources to the api
    api.add_resource(UserTokensResource, '/user_tokens', '/user_tokens/<int:id>') # add the resources to the api
    api.add_resource(LoginAttemptsResource, '/login_attempts', '/login_attempts/<int:id>')
    api.add_resource(WorkspaceResource, '/workspaces', '/workspaces/<int:id>')
    api.add_resource(TeamResource, '/teams', '/teams/<int:id>')
    api.add_resource(TeamUserResource, '/team_users', '/team_users/<int:id>')
    api.add_resource(TeamUserInviteResource, '/team_user_invites', '/team_user_invites/<int:id>')
    api.add_resource(CustomRoleResource, '/custom_roles', '/custom_roles/<int:id>')
    api.add_resource(FolderCategoryResource, '/folder_categories', '/folder_categories/<int:id>')
    api.add_resource(FolderItemResource, '/folder_items', '/folder_items/<int:id>')
    api.add_resource(OrganisationResource, '/organisations', '/organisations/<int:id>')
    api.add_resource(OrganisationUserResource, '/organisation_users', '/organisation_users/<int:id>')
    api.add_resource(AppLookupResource, '/app_lookups', '/app_lookups/<int:id>')

    dataset_blueprint = Blueprint('dataset', __name__, url_prefix=f'/api/v{Config.API_VERSION}')
    # app.register_blueprint(core_blueprint)
    ds_api = Api(dataset_blueprint)
    from app.views.dataset import DatasetResource, ColumnsResource, DatasetStatsResource, TagsResource, DatasetTagsResource, SearchHistoryResource, CategoryResource, DataTypeResource, DatabaseConnectionResource
    # from app.views.hub_api import HubApiResource
    from app.views.dataset_file import DatasetFilesResource
    from app.views.share import ShareResource
   
    from app.views.connection import ConnectionResource, ApiConnectionResource, ConnectionLogResource

    ds_api.add_resource(DatasetResource, '/datasets', '/datasets/<int:id>')
    ds_api.add_resource(DatasetFilesResource, '/dataset_files', '/dataset_files/<int:id>')
    ds_api.add_resource(ColumnsResource, '/columns', '/columns/<int:id>')
    ds_api.add_resource(DatasetStatsResource, '/dataset_stats', '/dataset_stats/<int:id>')
    ds_api.add_resource(ShareResource, '/shares', '/shares/<int:id>')
    ds_api.add_resource(TagsResource, '/tags', '/tags/<int:id>')
    ds_api.add_resource(DatasetTagsResource, '/dataset_tags', '/dataset_tags/<int:id>')
    ds_api.add_resource(CategoryResource, '/categories', '/categories/<int:id>')
    ds_api.add_resource(SearchHistoryResource, '/search_history', '/search_history/<int:id>')
    ds_api.add_resource(DataTypeResource, '/data_types', '/data_types/<int:id>')
    ds_api.add_resource(DatabaseConnectionResource, '/database_connections', '/database_connections/<int:id>')
    ds_api.add_resource(ConnectionResource, '/connections', '/connections/<int:id>')
    ds_api.add_resource(ApiConnectionResource, '/api_connections', '/api_connections/<int:id>')
    ds_api.add_resource(ConnectionLogResource, '/connection_logs', '/connection_logs/<int:id>')

    #ds_api
    #ds_api

    visualize_blueprint = Blueprint('visualize', __name__)
    visualize_api = Api(visualize_blueprint)
    from app.modules.visualize.views.core import ChartDataResource, ChartResource, DashboardResource

    visualize_api.add_resource(ChartDataResource, '/chart-data', '/chart-data/<int:id>')
    visualize_api.add_resource(ChartResource, '/charts', '/charts/<int:id>')
    visualize_api.add_resource(DashboardResource, '/dashboards', '/dashboards/<int:id>')

    dhis_blueprint = Blueprint('dhis', __name__)
    dhis_api = Api(dhis_blueprint)

    from app.modules.dhis.views import DHISResource
    dhis_api.add_resource(DHISResource, '/dhis', '/dhis/<int:id>')

    app.register_blueprint(dhis_blueprint, url_prefix='/api/v1')
    app.register_blueprint(visualize_blueprint, url_prefix='/api/v1')
    app.register_blueprint(core_blueprint, url_prefix='/api/v1')
    app.register_blueprint(dataset_blueprint, url_prefix=f'/api/v{Config.API_VERSION}')

    from app.routes.hub_api_blueprint import hub_api_blueprint
    from app.routes.scheduler_routes import scheduler_bp
    app.register_blueprint(scheduler_bp)
    from app.routes.auth import auth_blueprint
    app.register_blueprint(auth_blueprint, url_prefix='')
    app.register_blueprint(hub_api_blueprint, url_prefix='')


    from app.modules.visualize.views.core import charts_bp
    app.register_blueprint(charts_bp)

    # blueprint for data source module
    data_source_blueprint = Blueprint('data_source', __name__, url_prefix=f'/api/v{Config.API_VERSION}')
    data_source_api = Api(data_source_blueprint)
    
    from app.modules.data_source.views import DataElementResource, OrganisationUnitResource, DataValueResource, PeriodTypeResource, OrganisationUnitLevelResource, OrganisationMappingResource, FileDatasourceAPI, IndicatorResource, DataSetCreator
    data_source_api.add_resource(DataElementResource, '/data-elements', '/data-elements/<int:id>')
    data_source_api.add_resource(OrganisationUnitResource, '/organisation-units', '/organisation-units/<int:id>')
    data_source_api.add_resource(DataValueResource, '/data-values', '/data-values/<int:id>')
    data_source_api.add_resource(PeriodTypeResource, '/period_types', '/period_types/<int:id>')
    data_source_api.add_resource(OrganisationUnitLevelResource, '/organisation-unit-levels', '/organisation-unit-levels/<int:id>')
    data_source_api.add_resource(OrganisationMappingResource, '/organisation-mappings', '/organisation-mappings/<int:id>')
    data_source_api.add_resource(FileDatasourceAPI, '/file-datasource', '/file-datasource/<int:id>')
    data_source_api.add_resource(IndicatorResource, '/indicators', '/indicators/<int:id>')
    data_source_api.add_resource(DataSetCreator, '/data-set-creator', '/data-set-creator/<int:id>')


    app.register_blueprint(data_source_blueprint, url_prefix=f'/api/v{Config.API_VERSION}')


    @app.route('/api/app-info')
    def app_info():
        """
        Endpoint to return application information.
        """
        return jsonify({
            'name': Config.APP_NAME,
            'version': Config.APP_VERSION,
            'description': Config.APP_DESCRIPTION,
        })

    @app.route('/')
    def index():
        return 'Welcome to the Unified Data Repository'
    
    


