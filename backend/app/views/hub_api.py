from datetime import datetime
from typing import Union
from app.models.core import AppLookup, FolderItem
from flask import jsonify, request, make_response
from sqlalchemy import func
from app.extensions import db
from app.models.dataset import DatabaseConnection, DatasetSearch, Dataset, DatasetFiles, Tags, DatasetTags, Columns, Category
# get the current app
from flask_restful import Resource, reqparse
from flask_login import current_user
import uuid
import json
import duckdb
import polars as pl
from app.utils.dataset_utils import convert_file_to_parquet, get_file_schema, query_data
from pathlib import Path
from os import scandir, path
import pyarrow.parquet as arrow
from app.commons.encoders import CustomJSONEncoder
import os
from werkzeug.utils import secure_filename
# get the parquet_path from config
from config import Config
from app.commons.search_repository import add_document, DATASET_INDEX
from app.utils.database_utils import convert_table_data_to_parquet
from app.modules.dhis.utils.dhis_etl_data_processor import DHISETLDataProcessor, DHISDataProcessorInMemoryDuckDB
from app.modules.dhis.utils.dhis_api_util import DHISApiUtil
from app.commons.app_security import encrypt_string, decrypt_string

# create a logger
import logging

root = Path(__file__).parent.parent


class HubApiResource(Resource):


    def get_dataset(self, slug: Union[str, int], version: str = None):
        '''
        Get the dataset using the slug
        version: the version of the dataset to get, if not provided, the latest version will be returned
        1. Get the dataset from the database using the slug
        2. Get the tags associated with the dataset
        3. Get the category of the dataset
        4. Get the latest file associated with the dataset or the file with the specified version
        5. Read the first 10 rows of the file using duckdb
        6. Get the columns of the file
        7. Get the user who uploaded the dataset
        8. Return the dataset as a JSON response
        9. If the dataset is not found, return a 404 error
        '''

        if isinstance(slug, int):
            dataset = Dataset.query.get(slug)
        else:
            dataset = Dataset.query.filter_by(slug=slug).first()


        logging.info(f"Dataset found: {dataset.to_dict() if dataset else 'None'}")

        # check if the user has access to the dataset
        if dataset.is_public is False:
            if not current_user.is_authenticated:
                logging.warning("Access denied: User not authenticated")
                return make_response(jsonify({"message": "Access denied"}), 403)
            elif dataset.user_id != current_user.id :
                logging.warning("Access denied: User does not own the dataset")
                return make_response(jsonify({"message": "Access denied"}), 403)

        if not dataset:
            return make_response(jsonify({"message": "Dataset not found"}), 404)
        result = dataset.to_dict()
        # get the tags
        tags = Tags.query.join(DatasetTags, Tags.id == DatasetTags.tag_id).filter(DatasetTags.dataset_id == dataset.id).all()
        result['tags'] = [tag.name for tag in tags]

        # get the name of the category
        # result['category'] = category.name
        if not version or version == None:
        # get the latest file
            file = DatasetFiles.query.filter_by(dataset_id=dataset.id).order_by(DatasetFiles.created_at.desc()).first()
        else:
            file = DatasetFiles.query.filter_by(dataset_id=dataset.id, version_code=version).first()


        # read the first 10 rows of the file
        if file:
            query = f"SELECT * FROM read_parquet('{Config.PARQUET_PATH}{file.file_path}') LIMIT 10"

            df = query_data(query)
            # df = pl.from_arrow(duckdb.query(query).to_arrow_table())
            # result['preview'] = df.to_dicts()
            if hasattr(df, "to_dicts"):
                result['preview'] = df.to_dicts()
            else:
                result['preview'] = df.to_dict(orient="records")
        else:
            result['preview'] = []

        # get the version
        result['version'] = file.version_code if file else None
        result['version_id'] = file.id if file else 0

        versions = DatasetFiles.query.filter_by(dataset_id=dataset.id).all()
        result['versions'] = [version.to_dict() for version in versions]

        # get the columns
        columns = Columns.query.filter_by(dataset_file_id=file.id).all()
        result['columns'] = [column.to_dict() for column in columns]
        # get the user
        user = dataset.user.to_dict()
        result['user'] = user

        return make_response(jsonify(result), 200)


    def get_versions(self, slug: str, user=None):
        '''
        Get the versions for the dataset using the slug
        '''
        dataset = Dataset.query.filter_by(slug=slug).first()
        if not dataset:
            return make_response(jsonify({"message": "Dataset not found"}), 404)

        if not dataset.has_access(user):
            return make_response(jsonify({"message": "Access denied"}), 403)

        versions = DatasetFiles.query.filter_by(dataset_id=dataset.id).all()
        result = [version.to_dict() for version in versions]
        return make_response(jsonify(result), 200)

    def get_data(self, user, slug: str, version: str = None, limit: int = 20, shuffle: bool = False, page: int = 1, filters: dict = None):
        '''
        Get the files for the dataset using the slug
        '''

        # validate page and limit
        default_page = 1
        if page <= 0:
            page = default_page
        default_limit = 20
        if limit <= 0:
            limit = default_limit

        # get the dataset
        dataset = Dataset.query.filter_by(slug=slug).first()

        if not dataset:
            return make_response(jsonify({"message": "Dataset not found"}), 404)

        
        # check if the user has access to the dataset
        if not dataset.has_access(user):
            return make_response(jsonify({"message": "Access denied"}), 403)

        # the latest file
        if not version or version == None:
            file = DatasetFiles.query.filter_by(dataset_id=dataset.id).order_by(DatasetFiles.created_at.desc()).first()

            if not file:
                return make_response(jsonify({"status": "error", "message": "There is no file found for this dataset."}), 404)
        else:
            file = DatasetFiles.query.filter_by(dataset_id=dataset.id, version_code=version).first()

            if not file:
                return make_response(jsonify({"status": "error", "message": "File with the specified version does not exist."}), 404)

        # filtering the data based on the filters provided by the user
        conditions = []
        if filters is not None:
            allowed_ops = {"=", ">", "<", ">=", "<=", "!=", "LIKE", "IN"}

            for f in filters:
                field = f.get("field")
                op = f.get("op")
                value = f.get("value")

                if not field or not op or value is None:
                    return make_response(jsonify({"error": "Each filter must have 'field', 'op', and 'value'"}), 400)

                if op.upper() not in allowed_ops:
                    return make_response(jsonify({"error": f"Operator '{op}' not allowed"}), 400)

                if op.upper() == "IN":
                    if not isinstance(value, list):
                        return make_response(jsonify({"error": "IN operator requires a list of values"}), 400)
                    value_list = ", ".join([f"'{v}'" if isinstance(v, str) else str(v) for v in value])
                    condition = f"{field} IN ({value_list})"
                else:
                    val = f"'{value}'" if isinstance(value, str) else value
                    condition = f"{field} {op} {val}"

                conditions.append(condition)

        # Apply conditions to the query
        where_clause = " AND ".join(conditions) if conditions else "1=1"

        # read the file in duckdb
        query = f"SELECT * FROM read_parquet('{Config.PARQUET_PATH}{file.file_path}') WHERE {where_clause}"

        offset = (page - 1) * limit
        query += f" OFFSET {offset}  LIMIT {limit}"

        # expanding the query
        if shuffle and limit:
            query += f" USING SAMPLE {limit}"

        # Query the data using duckdb
        # df = pl.from_arrow(duckdb.query(query).to_arrow_table())
        df = query_data(query)
        # prepare the result
        result = {
            "page": page,
            "page_size": limit,
            "data": df.to_dicts(),
            "total_records": file.rows if file else 0,
            "total_pages": (file.rows // limit) + (1 if file.rows % limit > 0 else 0),
        }

        return make_response(jsonify(result), 200)

    def create_dataset_from_db(self):
        '''
        Handles POST request to create a dataset from a database connection.
        1. Receive a JSON payload from the request
        2. Convert the table data to Parquet format
        3. Create a dataset record in the database
        4. Create a schema for the dataset
        5. Create a version for the dataset
        6. Create a search vector for the dataset
        '''
        try:
            data = request.form.get("json")
            data = json.loads(data)

            # tags = data.get("tags", [])
            columns = data.get("columns", [])
            filename = data.get("file_name", None)
            rows = data.get("rows", 0)
            version_code = data.get("version_code", "")
            folder_id = data.get("folder_id", None)
            connection_id = data.get("connection_id", None)

            data.pop("file_name")
            data.pop("rows")
            data.pop("version_code")
            data.pop("folder_id", None)
            if "columns" in data:
                data.pop("columns")

            # get the slug the dataset_name
            slug = Dataset.generate_unique_slug(data.get("name", ""))
            
            # existing_dataset = Dataset.query.filter_by(slug=slug).all()
            # if len(existing_dataset) > 0:
            #     slug = f"{slug}-{len(existing_dataset)}" 
            
            filename = f"{slug}.parquet"
            parquet_path = f'{root}/vaults/default/{filename}'

            db_connection = db.session.query(DatabaseConnection).filter_by(id=connection_id, created_by=current_user.id).first()

            converted = convert_table_data_to_parquet(db_connection.get_connection_uri(), data.get("table_name"), output_file=parquet_path, db_type=db_connection.db_type)

            if not converted:
                return make_response(jsonify({"status": "error", "message": "Could not create dataset from the database connection. Ensure the connection and table name is correct."}), 400)
            
            # Create a dataset record
            dataset = Dataset(**data)
            dataset.user_id = current_user.id
            dataset.uid = str(uuid.uuid4())
            dataset.slug = slug
            dataset.is_public = dataset.is_public.lower() == "true"
            dataset.data_source_type_id = 34
            db.session.add(dataset)
            db.session.commit()

            if not version_code:
                dataset_files_count = DatasetFiles.query.filter_by(dataset_id=dataset.id).count()
                version_code = f"v{dataset_files_count + 1}"

            # create a new version of the dataset based on the uploaded file
            dataset_files = DatasetFiles(dataset_id=dataset.id, file_path=filename, version_code=version_code)
            dataset_files.rows = rows
            db.session.add(dataset_files)
            db.session.commit()

            # Save dataset columns
            dataset_columns = []
            for column in columns:
                column_entry = Columns(dataset_file_id=dataset_files.id, data_type=column["data_type"], name=column["name"])
                dataset_columns.append(column_entry)

            db.session.add_all(dataset_columns)
            db.session.commit()

            # Get the category based on the dataset's category_id
            category = Category.query.filter_by(id=dataset.category_id).first()

            # Create a search vector for the dataset
            column_names = [column['name'] for column in columns]

            app_lookup = AppLookup.query.filter_by(id=34).first()

            add_document(
                index_name=DATASET_INDEX,
                doc_id=str(dataset.id),
                body={
                    "dataset_id": dataset.id,
                    "name": dataset.name,
                    "description": dataset.description,
                   "category": category.name,
                   "category_id": category.id,
                    "user_id": current_user.id,
                    "uid": dataset.uid,
                    "slug": dataset.slug,
                    "created_at": dataset.created_at,
                    "column_description": ','.join(column_names),
                    "is_public": dataset.is_public,
                    "data_source_type": app_lookup.to_dict() if app_lookup else None,

                }
            )


            folder_item = FolderItem(folder_category_id=folder_id, item_id=dataset.id, created_by=current_user.id)
            db.session.add(folder_item)
            db.session.commit()

            return make_response(jsonify(dataset.to_dict()), 200)
        


        except Exception as e:
            db.session.rollback()
            print(f"Error creating dataset from DB: {e}")
            return make_response(jsonify({"status": "error", "message": "An error occurred while creating the dataset from the database connection."}), 500)

    def create_dataset_from_dhis(self):
        '''
        Handles POST request to create a dataset from a DHIS2 API connection.
        1. Receive a JSON payload from the request
        2. Convert the table data to Parquet format
        3. Create a dataset record in the database
        4. Create a schema for the dataset
        5. Create a version for the dataset
        6. Create a search vector for the dataset
        '''
        try:
            data = request.form.get("json")
            data = json.loads(data)

            # tags = data.get("tags", [])
            columns = data.get("columns", [])
            filename = data.get("file_name", None)
            rows = data.get("rows", 0)
            version_code = data.get("version_code", "")
            folder_id = data.get("folder_id", None)
            username = data.get("username", None)
            password = data.get("password", None)
            dhis2_api_url = data.get("dhis2_api_url", None)
            data_set_id = data.get("data_set_id", None)
            start_date = data.get("start_date", None)
            org_unit_id = data.get("org_unit_id", None)
            end_date = data.get("end_date", None)
            period_type = data.get("period_type", None)

            if end_date is None or end_date == "":
                # make the end_date to be current date
                end_date = datetime.now().strftime("%Y-%m-%d")


            

            data.pop("data_set_id")
            data.pop("dhis2_api_url")
            data.pop("username")
            data.pop("password")
            data.pop("start_date")
            data.pop("end_date")
            data.pop("org_unit_id")
            data.pop("period_type")
            data.pop("file_name")
            data.pop("rows")
            data.pop("version_code")
            data.pop("folder_id", None)
            
            if "columns" in data:
                data.pop("columns")

            # get the slug the dataset_name
            slug = Dataset.generate_unique_slug(data.get("name", ""))
            # existing_dataset = Dataset.query.filter_by(slug=slug).all()
            # if len(existing_dataset) > 0:
            #     slug = f"{slug}-{len(existing_dataset)}" 
            
            filename = f"{slug}.parquet"
            parquet_path = f'{root}/vaults/default/{filename}'

            dhis_util = DHISApiUtil(dhis2_api_url, username, password)
            dhis_processor = DHISDataProcessorInMemoryDuckDB(dhis_util, config=Config)
          

            data_path = dhis_processor.process_data_batches_by_dates(data_set_id, start_date, end_date, org_unit_id, parquet_path, period_type)

            print(f"DHIS2 Processing Result: {data_path}")

            query = f"SELECT * FROM read_parquet('{data_path}') LIMIT 10"

            df = query_data(query)


            print(f"DHIS2 DataFrame: {df.head()}")

           
            converted = Path(data_path).exists()


            if not converted:
                return make_response(jsonify({"status": "error", "message": "Could not create dataset from the database connection. Ensure the connection and table name is correct."}), 400)
            
            extra = {
                    "username": username,
                    "dhis2_api_url": dhis2_api_url,
                    "data_set_id": data_set_id,
                    "start_date": start_date,
                    "end_date": end_date,
                    "org_unit_id": org_unit_id,
                    "period_type": period_type,
                    "password": encrypt_string(password) if password else None
                }
            # Create a dataset record
            dataset = Dataset(**data)
            dataset.user_id = current_user.id
            dataset.uid = str(uuid.uuid4())
            dataset.slug = slug
            dataset.is_public = dataset.is_public.lower() == "true"
            dataset.data_source_type_id = 35
            dataset.extra = extra
            db.session.add(dataset)
            db.session.commit()

            if not version_code:
                dataset_files_count = DatasetFiles.query.filter_by(dataset_id=dataset.id).count()
                version_code = f"v{dataset_files_count + 1}"

            # create a new version of the dataset based on the uploaded file
            dataset_files = DatasetFiles(dataset_id=dataset.id, file_path=filename, version_code=version_code)
            dataset_files.rows = rows
            db.session.add(dataset_files)
            db.session.commit()

            # Save dataset columns
            dataset_columns = []
            for column in columns:
                column_entry = Columns(dataset_file_id=dataset_files.id, data_type=column["data_type"], name=column["name"])
                dataset_columns.append(column_entry)

            db.session.add_all(dataset_columns)
            db.session.commit()

            # Get the category based on the dataset's category_id
            category = Category.query.filter_by(id=dataset.category_id).first()

            # Create a search vector for the dataset
            column_names = [column['name'] for column in columns]

            app_lookup = AppLookup.query.filter_by(id=34).first()

            add_document(
                index_name=DATASET_INDEX,
                doc_id=str(dataset.id),
                body={
                    "dataset_id": dataset.id,
                    "name": dataset.name,
                    "description": dataset.description,
                   "category": category.name,
                   "category_id": category.id,
                    "user_id": current_user.id,
                    "uid": dataset.uid,
                    "slug": dataset.slug,
                    "created_at": dataset.created_at,
                    "column_description": ','.join(column_names),
                    "is_public": dataset.is_public,
                    "data_source_type": app_lookup.to_dict() if app_lookup else None,

                }
            )


            folder_item = FolderItem(folder_category_id=folder_id, item_id=dataset.id, created_by=current_user.id)
            db.session.add(folder_item)
            db.session.commit()

            return make_response(jsonify(dataset.to_dict()), 200)
        


        except Exception as e:
            db.session.rollback()
            print(f"Error creating dataset from DHIS2: {e}")
            return make_response(jsonify({"status": "error", "message": "An error occurred while creating the dataset from the database connection."}), 500)


    def post(self):
        '''
        Handles POST request.
        1. Receive a file from the request
        2. Save the file to the server
        3. Create a dataset record in the database
        4. Create a schema for the dataset
        5. Create a version for the dataset
        6. Create tags for the dataset
        7. Create a search vector for the dataset
        '''
        try:
            # Receive a file from the request
            data = request.form.get("json")
            data = json.loads(data)

            # tags = data.get("tags", [])
            columns = data.get("columns", [])
            filename = data.get("file_name", None)
            rows = data.get("rows", 0)
            version_code = data.get("version_code", "")
            folder_id = data.get("folder_id", None)

            # Remove the tags and columns from the data
            # data.pop("tags")
            data.pop("file_name")
            data.pop("rows")
            data.pop("version_code")
            data.pop("folder_id", None)
            if "columns" in data:
                data.pop("columns")

            

            dataset = Dataset(**data)
            dataset.user_id = current_user.id
            dataset.uid = str(uuid.uuid4())
            slug = Dataset.generate_unique_slug(dataset.name)
            dataset.slug = slug

            parquet_file_name = f"{slug}.parquet" # filename

            # check if a the files is a parquet file
            if not filename.endswith(".parquet"):
                # Save the file to the server
                save_path = os.path.join(root, "uploads", filename)

                parquet_path = f'{root}/vaults/default/{parquet_file_name}'
                file_path = convert_file_to_parquet(save_path, parquet_path)

            else:
                # if the file is a parquet file, save it to the vaults folder
                file_path = os.path.join(root, "vaults", "default", parquet_file_name)

            

            # Convert is_public to boolean
            dataset.is_public = dataset.is_public.lower() == "true"

            db.session.add(dataset)
            db.session.commit()

           
            # if version_code is not provided, create a new version code
            if not version_code:
                dataset_files_count = DatasetFiles.query.filter_by(dataset_id=dataset.id).count()
                version_code = f"v{dataset_files_count + 1}"

            # create a new version of the dataset based on the uploaded file
            dataset_files = DatasetFiles(dataset_id=dataset.id, file_path=parquet_file_name, version_code=version_code)
            dataset_files.rows = rows
            db.session.add(dataset_files)
            db.session.commit()

            # Save dataset columns
            dataset_columns = []
            for column in columns:
                column_entry = Columns(dataset_file_id=dataset_files.id, data_type=column["data_type"], name=column["name"])
                dataset_columns.append(column_entry)

            db.session.add_all(dataset_columns)
            db.session.commit()

            # Get the category based on the dataset's category_id
            category = Category.query.filter_by(id=dataset.category_id).first()

            # Create a search vector for the dataset
            column_names = [column['name'] for column in columns]
            # get applookup for 34
  

            folder_item = FolderItem(folder_category_id=folder_id, item_id=dataset.id, created_by=current_user.id)
            db.session.add(folder_item)
            db.session.commit()

            # db.session.add(dataset_search)
            # db.session.commit()

            # delete the file from the server
            os.remove(save_path)

            return make_response(jsonify(dataset.to_dict()), 200)

        except Exception as e:
            # Rollback the transaction in case of an error
            db.session.rollback()
            print(f"Error occurred: {e}")
            return make_response(jsonify({"status": "error", "message": "An error occurred while processing the dataset."}), 500)

    def put(self, id):
        item = self.model.query.get(id)
        data = request.json
        for key, value in data.items():
            setattr(item, key, value)
        db.session.commit()
        return jsonify(item.to_dict())

    def delete(self, id):
        item = self.model.query.get(id)
        db.session.delete(item)
        db.session.commit()
        return {"message": "Item deleted successfully"}

    # write a script to upload a file to the server and return the file path as a secured path
    def upload_file(self):
        '''
         Upload a dataset file to the server and reurn the name of the file, the schema of the file and the number of rows in the file
        '''
        file = request.files['file']
        filename = secure_filename(file.filename)

        allowedExtensions = [
        '.csv', '.xls', '.xlsx', '.json', '.parquet', '.sas7bdat', '.dta', '.sav', '.tsv'
        ]
        # convert the extensions to lower case
        

        if not any(filename.lower().endswith(ext) for ext in allowedExtensions):
            return make_response(jsonify({"status": "error", "message": "Unsupported file format."}), 400)

        # check if the file is a parquet file
        if not filename.endswith(".parquet"):
            # Save the file to the server
            file_path = os.path.join(root, "uploads", filename)
        else:
            # if the file is a parquet file, save it to the vaults folder
            file_path = os.path.join(root, "vaults", "default", filename)
            # save the file to the server
        file.save(file_path)
        # read the first 10 rows of the file
        result = get_file_schema(file_path)
        file_schema = result['schema']

        serializable_schema = {
            key: str(value) if not isinstance(value, (str, int, float, list, dict)) else value
            for key, value in file_schema.items()
        }

        # convert to json array with column names, data type and description
        json_array = [{"name": key, "data_type": value, "description": "" } for key, value in serializable_schema.items()]

        # file_schema_json = json.dumps(json_array, indent=4)

        result = {
            "file_path": filename,
           "file_schema": json_array,
           "rows": result['rows'],
        }
        return jsonify(result)



