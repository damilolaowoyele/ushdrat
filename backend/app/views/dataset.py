import datetime
from app.commons.resource import BaseResource
from app.models.dataset import DatabaseConnection, Dataset, DataType, Columns, DatasetFiles, DatasetStats, Tags, DatasetTags, SearchHistory, Category
from app.models.core import AppLookup
from flask import jsonify, make_response, request
from app.commons.search_repository import update_document, DATASET_INDEX
from flask_login import current_user
from app.extensions import db

class CategoryResource(BaseResource):
    def __init__(self):
        super().__init__(model = Category, login_required_endpoints={
            'get': False,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})

class DatasetResource(BaseResource):
    def __init__(self):
        super().__init__(model = Dataset, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})
        
    
    def put(self, id):
        # update the the dataset in elasticsearch
        dataset = Dataset.query.filter_by(id=id).first()
        if not dataset:
            return {"message": "Dataset not found"}, 404
        
        data = request.get_json()
        # update the dataset object
        for key, value in data.items():
                # check if model has a boolean value and convert it to bool
                if isinstance(value, str) and value.lower() in ['true', 'false']:
                    value = value.lower() == 'true'
                setattr(dataset, key, value)

        dataset.updated_by = current_user.id
        dataset.updated_at = datetime.datetime.now(datetime.timezone.utc)
        db.session.commit()
        
        category = Category.query.filter_by(id=dataset.category_id).first()
        # get the last columns of the dataset
        last_dataset_file = DatasetFiles.query.filter_by(dataset_id=dataset.id).order_by(DatasetFiles.created_at.desc()).first()
        columns = Columns.query.filter_by(dataset_file_id=last_dataset_file.id).all()
        column_names = [column.name for column in columns]

     
        return make_response(jsonify(dataset.to_dict()), 200)  



class ColumnsResource(BaseResource):
    def __init__(self):
        super().__init__(model = Columns, login_required_endpoints={
            'get': False,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})


    def get(self, id: int = None):
        '''
        Handles GET request for columns based on the version.
        
        Args:
            id (int, optional): The ID of the dataset version to retrieve columns for. Defaults to None.
        
        Returns:
            JSON response containing the columns of the specified dataset.
        '''
        if id:
            columns = Columns.query.filter_by(dataset_file_id=id).all()
            return jsonify([column.to_dict() for column in columns])
        else:
            return jsonify({"message": "Dataset ID is required"}), 400

class DatasetStatsResource(BaseResource):
    def __init__(self):
        super().__init__(model = DatasetStats, login_required_endpoints={
            'get': False,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})

class TagsResource(BaseResource):
    def __init__(self):
        super().__init__(model = Tags, login_required_endpoints={
            'get': False,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': ['admin'], 'post': [], 'put': ['admin'], 'delete': ['admin']}
            )

class DatasetTagsResource(BaseResource):
    def __init__(self):
        super().__init__(model = DatasetTags, login_required_endpoints={
            'get': False,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})

class SearchHistoryResource(BaseResource):
    def __init__(self):
        super().__init__(model = SearchHistory, login_required_endpoints={
            'get': False,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})


class DataTypeResource(BaseResource):
    def __init__(self):
        super().__init__(model = DataType, login_required_endpoints={
            'get': False,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})
        


class DatabaseConnectionResource(BaseResource):
    def __init__(self):
        super().__init__(model = DatabaseConnection, login_required_endpoints={
            'get': True, # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            user_initiated=True,
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})
