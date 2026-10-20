from datetime import datetime, timezone
import json
import time
from typing import Union
import uuid
from app.models.dataset import Dataset, DatasetFiles
from app.commons.resource import BaseResource
from app.modules.visualize.models import Chart, Dashboard
from app.commons.encoders import CustomJSONEncoder
from config import Config
import duckdb
import polars as pl
from app.extensions import db
from flask_restful import Resource
from flask import request, jsonify, make_response
from app.utils.dataset_utils import convert_df, get_unique_values_from_parquet, query_data, build_chart_query
from app.modules.visualize.entities import ChartData
from flask_login import current_user
from config import Config
from flask import Blueprint, send_from_directory
from app.commons.search_repository import add_document, search_documents, CHART_INDEX
from app.extensions import cache


class ChartDataResource(Resource):    
    """
    Resource for handling chart data.
    This can be used to fetch or post chart-related data.
    """
    
    def post(self):
        """
        Handle POST requests to receive chart data.
        This could be used to save chart configurations or data.
        """
        data = request.get_json()
        if not data:
            return {"error": "No data provided"}, 400
        
        # convert the data to a ChartData object
        chart_data = ChartData(**data)
        
        # data_set_id = data.get('datasetId', None)
        # get columns from the data as a list
        # columns = data.get('columns', [])
        # version = data.get('version', None)
        # metrics = data.get('metrics', None)
        if chart_data.dataset_id is None:
            return {'error': 'Data set ID is required'}, 400
        
        dataset = Dataset.query.filter_by(id=chart_data.dataset_id).first()
        if not dataset:
            return make_response(jsonify({"message": "Dataset not found"}), 404)
     

        if not chart_data.version or chart_data.version == None:
        # get the latest file
            file = DatasetFiles.query.filter_by(dataset_id=dataset.id).order_by(DatasetFiles.created_at.desc()).first()
        else:
            file = DatasetFiles.query.filter_by(dataset_id=dataset.id, version_code=chart_data.version).first()

        if not file:
            return make_response(jsonify({"message": "Dataset file not found"}), 404)

    
        result = {}
        # read the first 10 rows of the file

        query = build_chart_query(chart_data, f"{Config.PARQUET_PATH}{file.file_path}")
        df = query_data(query)

        if df is None:
            return make_response(jsonify({"message": "DuckDB query failed", "query": query}), 400)

        # df = pl.from_arrow(duckdb.query(query).to_arrow_table())
        is_empty = df.empty if hasattr(df, "empty") else df.is_empty()
        # get the data from each of the columns
        if is_empty:
            return make_response(jsonify({"message": "No data found"}), 404)
        
        # result['labels'] = {col: df[col].to_list() for col in columns} # Get the data from the specified columns
        result['labels'] = [ {"column_name": col, "values": df[col].to_list()} for col in chart_data.columns]

        col_data = [ {"column_name": col, "values": df[col].to_list()} for col in df.columns if col not in chart_data.columns]

        # enumerate col_data
        for i, col in enumerate(col_data):
            col['type']= chart_data.metrics[i]['chart_type']


        # for each of the columns in col_data, get chart_data.data with name corresponding to the column name and add all the other properties to col_data
        if 1 == 0:
            for col in col_data:
                if chart_data.data:
                    # get series in chart_data.data with name corresponding to the column name
                    series = next((s for s in chart_data.data if s['name'] == col['column_name']), None)
                    if series:
                        # add all propertires that are not already in col_data
                        col.update({k: v for k, v in series.items() if k not in col})


        result['data'] = col_data

        # return all the non specified columns as data
        # result['data'] = [ {"column_name": col, "values": df[col].to_list()} for col in df.columns if col not in chart_data.columns]
        result = json.dumps(result, cls=CustomJSONEncoder)
        return make_response(result, 200)

    @cache.cached(timeout=180, query_string=True)
    def get(self):
        """
        Handle GET requests to fetch chart data.
        This could be used to retrieve existing chart configurations or data.
        """

        data = request.args
        data_set_id = data.get('dataset_id', None)
        if data_set_id is None:
            return {'error': 'Data set ID is required'}, 400
        
        version = data.get('version', None)
        
        dataset = Dataset.query.filter_by(id=data_set_id).first()
        if not dataset:
            return make_response(jsonify({"message": "Dataset not found"}), 404)
     

        if not version or version == None:
        # get the latest file
            file = DatasetFiles.query.filter_by(dataset_id=dataset.id).order_by(DatasetFiles.created_at.desc()).first()
        else:
            file = DatasetFiles.query.filter_by(dataset_id=dataset.id, version_code=version).first()
        
        result = {}
        # check an argument for unique values is provided
        unique_values = data.get('unique_values', None)

        file_path = f'{Config.PARQUET_PATH}{file.file_path}'

        if unique_values:
            result['unique_values'] = get_unique_values_from_parquet(file_path, unique_values) 
        else:
            result['unique_values'] = []

 
        return make_response(jsonify(result), 200)
    

# create a route for accessing the chart thumbnail

charts_bp = Blueprint('charts', __name__)

@charts_bp.route('/charts/thumbnail/<path:filename>', methods=['GET'])
def chart_thumbnail(filename):
    return send_from_directory(Config.CHART_THUMBNAIL_PATH, filename, as_attachment=False)


class ChartResource(BaseResource):
    """
    View for handling chart-related operations.
    This can be used to fetch or post chart configurations or data.
    """

    def __init__(self):
        super().__init__(model=Chart, login_required_endpoints={
            'get': False,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
        }, roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})


    # override the post method to include chart data functionality
    def post(self):
        """
        Handle POST requests to receive chart data.
        This could be used to save chart configurations or data.
        """
        file = request.files.get('file')


        data = request.form.get('chart')
        # recieve data from the request
        # data = request.get_json()

        if not data:
            return {"error": "No data provided"}, 400
        
        # convert the data to a ChartData object
        # convert data to json
        data = json.loads(data)
        # remove dataset
        data.pop("dataset", None)
        data.pop("created_by_user", None)
        data.pop("updated_by_user", None)

        chart = Chart(**data)
        chart.created_by = current_user.id

    # check if chart already exists
        existing_chart = Chart.query.filter_by(id=chart.id).first()
        if existing_chart:
            # update existing chart

            existing_chart.name = chart.name
            existing_chart.dataset_id = chart.dataset_id
            existing_chart.dimensions = chart.dimensions
            existing_chart.metrics = chart.metrics
            existing_chart.filters = chart.filters
            existing_chart.options = chart.options
            existing_chart.chart_type = chart.chart_type
            existing_chart.uid = chart.uid
            existing_chart.is_public = chart.is_public
            existing_chart.data = chart.data
            existing_chart.updated_by = current_user.id
            existing_chart.options = chart.options
            db.session.commit()
            
        else:
            chart.uid = str(uuid.uuid4())
            db.session.add(chart)
            db.session.commit()

        # get the dataset
        dataset = Dataset.query.get(chart.dataset_id)
        if not dataset:
            dataset = {
                "id": None,
                "name": None,
            }
        else:
            dataset = {
                "id": dataset.id,
                "name": dataset.name,
            }




        if file:
            # Save the file to the server
            filename = f'{chart.uid}.{file.filename.split(".")[-1]}'
            file_path = f"{Config.CHART_THUMBNAIL_PATH}/{filename}"
            file.save(file_path)
            chart.file_path = file_path
        
        return make_response(jsonify(chart.to_dict()), 201)
    



class DashboardResource(BaseResource):
    '''
    Resource for managing dashboards
    '''
    def __init__(self):
        super().__init__(model=Dashboard, login_required_endpoints={
            'get': False,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
        }, roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})


    def post(self):
        file = request.files.get('file')
        data = request.form.get('dashboard')
        if data:
            data = json.loads(data)
        else:
            return make_response(jsonify({"message": "No dashboard data provided"}), 400)
        dashboard = Dashboard(**data)
        dashboard.created_by = current_user.id
        db.session.add(dashboard)
        db.session.commit()
        if file:
            # Save the file to the server
            filename = f'{dashboard.uid}.{file.filename.split(".")[-1]}'
            file_path = f"{Config.DASHBOARD_THUMBNAIL_PATH}/{filename}"
            file.save(file_path)
            # dashboard.file_path = file_path
        return make_response(jsonify(dashboard.to_dict()), 201)
    

    def put(self, id):
        file = request.files.get('file')
        data = request.form.get('dashboard')
        if data:
            data = json.loads(data)
        else:
            return make_response(jsonify({"message": "No dashboard data provided"}), 400)
        dashboard = Dashboard.query.get(id)
        if not dashboard:
            return make_response(jsonify({"message": "Dashboard not found"}), 404)

        
        dashboard.title = data.get('title', dashboard.title)
        dashboard.charts = data.get('charts', dashboard.charts)
        dashboard.created_at = data.get('created_at', dashboard.created_at)
        dashboard.created_by = data.get('created_by', dashboard.created_by)
        dashboard.updated_at = datetime.now(timezone.utc)
        dashboard.updated_by = current_user.id
        dashboard.uid = data.get('uid', dashboard.uid)
        dashboard.extra = data.get('extra', dashboard.extra)
        db.session.commit()
        if file:
            # Save the file to the server
            filename = f'{dashboard.uid}.{file.filename.split(".")[-1]}'
            file_path = f"{Config.DASHBOARD_THUMBNAIL_PATH}/{filename}"
            file.save(file_path)
            
        return make_response(jsonify(dashboard.to_dict()), 200)

@charts_bp.route('/dashboards/thumbnail/<path:filename>', methods=['GET'])
def dashboard_thumbnail(filename):
    return send_from_directory(Config.DASHBOARD_THUMBNAIL_PATH, filename, as_attachment=False)