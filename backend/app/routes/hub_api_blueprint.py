from flask import Blueprint, request
from flask_restful import Api
from app.views.hub_api import HubApiResource
from app.commons.route import token_required
from flask_login import login_required

# Create a Blueprint for the Hub API
hub_api_blueprint = Blueprint('dataapi', __name__)
api = Api(hub_api_blueprint)

api_root = "hub_api"


@hub_api_blueprint.route('/hub_api/<string:slug>', methods=['GET'])
# @login_required
def get_data_single(slug):
    """
    Get a dataset by its UID.
    """
    version = request.args.get('version', None)
    resource_instance = HubApiResource()
    return resource_instance.get_dataset(slug=slug, version=version)


@hub_api_blueprint.route(f'/{api_root}/<int:id>', methods=['GET'])
@login_required
def get_data_single_by_id(id):
    """
    Get a dataset by its UID.
    """
    version = request.args.get('version', None)
    resource_instance = HubApiResource()
    return resource_instance.get_dataset(slug=id, version=version)


@hub_api_blueprint.route(f'/{api_root}/<string:slug>/schema', methods=['GET'])
@login_required
@token_required
def get_schema_route(slug, user=None):
    """
    Get the schema of a dataset by its slug.
    """
    resource_instance = HubApiResource()
    return resource_instance.get_schema(user=user, slug=slug)


@hub_api_blueprint.route(f'/{api_root}/<string:slug>/data', methods=['GET'])
@login_required
@token_required
def get_data_route(slug: str, user=None):

    version = request.args.get('version', None)  # Extract 'version' from query string
    limit = request.args.get('page_size', 20, type=int)  # Optional: Add 'limit' as well
    shuffle = request.args.get('shuffle', 'false').lower() == 'true'  # Optional: Add 'shuffle'
    page = request.args.get('page', 1, type=int)  # Optional: Add 'page'

    resource_instance = HubApiResource()
    return resource_instance.get_data(user=user, slug=slug, version=version, limit=limit, shuffle=shuffle, page=page)


@hub_api_blueprint.route(f'/{api_root}/<string:slug>/data', methods=['POST'])
@login_required
@token_required
def get_data_route_post(slug: str, user=None):
    # get the request as a json

    data = request.get_json()

    version = data.get('version', None)
    limit = data.get('page_size', 20)  # Optional: Add 'limit' as well
    shuffle = data.get('shuffle', 'false').lower() == 'true'  # Optional: Add 'shuffle'
    page = data.get('page', 1)  # Optional: Add 'page'
    filters = data.get('filters', None)  # Optional: Add 'filters'

    resource_instance = HubApiResource()
    return resource_instance.get_data(user=user, slug=slug, version=version, limit=limit, shuffle=shuffle, page=page, filters=filters)


@hub_api_blueprint.route(f'/{api_root}/<string:slug>/versions', methods=['GET'])
@login_required
@token_required
def get_versions_route(slug: str, user=None):
    resource_instance = HubApiResource()
    return resource_instance.get_versions(user=user, slug=slug)


@hub_api_blueprint.route(f'/{api_root}/<string:slug>/summary', methods=['GET'])
@login_required
@token_required
def get_summary_route(slug: str, user=None):
    """ Get the summary of a dataset by its slug."""
    # data = request.get_json()
    # fields = data.get('fields', None)
    fields = request.args.get('fields', None)
    resource_instance = HubApiResource()
    return resource_instance.get_summary(user=user, slug=slug, fields=fields)

@hub_api_blueprint.route('/hub_api', methods=['POST'])
@login_required
def post_data():
    resource_instance = HubApiResource()
    return resource_instance.post()

@hub_api_blueprint.route('/hub_api/post_db', methods=['POST'])
@login_required
def post_db():
    resource_instance = HubApiResource()
    return resource_instance.create_dataset_from_db()


@hub_api_blueprint.route('/hub_api/post_dhis', methods=['POST'])
@login_required
def post_dhis():
    resource_instance = HubApiResource()
    return resource_instance.create_dataset_from_dhis()


@hub_api_blueprint.route(f'/{api_root}/upload', methods=['POST'])
@login_required
def upload_data():
    resource_instance = HubApiResource()
    return resource_instance.upload_file()

