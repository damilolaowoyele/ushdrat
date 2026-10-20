from datetime import time
from app.commons.resource import BaseResource
from app.models.dataset import DatasetFiles, Columns
from flask import jsonify, request, make_response
import os
from pathlib import Path
from app.extensions import db
from app.utils.dataset_utils import convert_file_to_parquet
from flask_login import login_required


root = Path(__file__).parent.parent

class DatasetFilesResource(BaseResource):
    def __init__(self):
        super().__init__(model = DatasetFiles, login_required_endpoints={
            'get': False,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [''], 'post': [], 'put': [''], 'delete': ['']})

    # override the post method to include file upload functionality
    @login_required
    def post(self):
        # Implement file upload logic here
        data = request.get_json()

        filename = data.get('filename')
        dataset_id = data.get('dataset_id')
        version_code = data.get('version_code')
        rows = data.get('rows')

        full_name = ""
        # check if a the files is a parquet file
        if not filename.endswith(".parquet"):
            # Save the file to the server

            save_path = os.path.join(root, "uploads", filename)
            file_name = filename.split(".")[0]
            parquet_path = f'{root}/vaults/default/{file_name}.parquet'

            # check if a file with the same name already exists
            if os.path.exists(parquet_path):
                # if it exists, append a timestamp to the filename
                timestamp = int(time.time())
                parquet_path = f'{root}/vaults/default/{file_name}_{timestamp}.parquet'
                full_name = f'{file_name}_{timestamp}.parquet'

            file_path = convert_file_to_parquet(save_path, parquet_path)
        else:
            # if the file is a parquet file, save it to the vaults folder
            # check if a file with the same name already exists
            if os.path.exists(file_path):
                # if it exists, append a timestamp to the filename
                timestamp = int(time.time())
                file_path = f'{root}/vaults/default/{file_name}_{timestamp}.parquet'
                full_name = f'{file_name}_{timestamp}.parquet'

            file_path = os.path.join(root, "vaults", "default", filename)

        
        # if version_code is not provided, create a new version code
        if not version_code:
            dataset_files_count = DatasetFiles.query.filter_by(dataset_id=dataset_id).count()
            version_code = f"v{dataset_files_count + 1}"

        # create a new version of the dataset based on the uploaded file
        dataset_files = DatasetFiles(dataset_id=dataset_id, file_path=full_name, version_code=version_code)
        dataset_files.rows = rows
        db.session.add(dataset_files)
        db.session.commit()

        # add columns to the dataset
        columns = data.get('columns')
        dataset_columns = []
        for column in columns:
            column_name = column['name']
            data_type = column['data_type']
            description = column['description']

            # create a new column for the dataset
            column = Columns(name=column_name, data_type=data_type, dataset_file_id=dataset_files.id, description=description)
            dataset_columns.append(column)
            
        if len(dataset_columns) > 0:
            db.session.add_all(dataset_columns)
            db.session.commit()

        # serialize dataset_columns
        columns = [column.to_dict() for column in dataset_columns]

        return make_response(jsonify({
            'message': 'File uploaded successfully',
            'file_path': full_name,
            'version_code': version_code,
            'rows': rows,
            'columns': columns
        }), 200)