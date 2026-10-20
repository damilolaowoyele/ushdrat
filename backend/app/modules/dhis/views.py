import datetime

from flask_login import current_user

from app.models.dataset import Connection
from flask_restful import Resource
from flask import current_app, make_response, request, jsonify
import requests
from requests.auth import HTTPBasicAuth
import pandas as pd
from app.services.dhis_data_service import to_dhis2_period, convert_dhis2_to_dataframe, get_dhis2_periods_range
from app.modules.dhis.tasks import fetch_dhis_dataframe
from app.extensions import db


class DHISResource(Resource):

    def get(self):
        return {"message": "Hello from DHISResource"}
    
    def post(self):
        data_json = request.get_json()
        type_of_process = data_json.get("type_of_process")
       
        # Process the data as needed
        if type_of_process == "login":
            # Handle login process
            username = data_json.get("username")
            password = data_json.get("password")
            base_url = data_json.get("url").rstrip('/')
            auth = HTTPBasicAuth(username=username, password=password)

            try:
                url = base_url + '/api/me'

                response = requests.get(url, auth=auth)
                data = response.json()
                
                if (response.status_code != 200):
                    return jsonify({'error': 'There was an issue authenticating the user, please ensure that the above details are correct.', 'status':500})

                
                org_unit = data['organisationUnits'][0]['id']
                dataset_ids = data['dataSets']

                # get datasets from list of datasets
                url = base_url + '/api/dataSets?paging=false&fields=id,name,periodType'
                response = requests.get(url, auth=auth)
                all_datasets = response.json()['dataSets']

                # get all data elements for the dhis2
                url = base_url + '/api/dataElements?paging=false&fields=id,name'
                response = requests.get(url, auth=auth)
                all_data_elements = response.json()['dataElements']

                # get all the indicators for the dhis2
                url = base_url + '/api/indicators?paging=false&fields=id,name'
                response = requests.get(url, auth=auth)
                all_indicators = response.json()['indicators']
                
                datasets = []
                for dataset in all_datasets:
                    if dataset['id'] in dataset_ids:
                        datasets.append(dataset)

                columns = ['dataElement', 'period', 'organisationUnit', 'value', 'startDate', 'endDate', 'category', 'orgAttribute', 'dataElementName']
                # Create DataFrame
                df = pd.DataFrame(columns=columns)
                # Define the data types for each column
                dtypes = {
                    'dataElement': 'str',
                    'period': 'str',
                    'dataElementName': 'str',
                    'organisationUnit': 'str',
                    'value': 'float64',
                    'startDate': 'datetime64[ns]',
                    'endDate': 'datetime64[ns]',
                    'category': 'str',
                    'orgAttribute': 'str',
                }
                # Convert the data types for all columns
                df = df.astype(dtypes)
                df = df.reset_index(drop=True)

                # return the schema of the dataframe as {"name": key, "data_type": value, "description": "" }
                schema = [
                    {"name": col, "data_type": str(df[col].dtype), "description": ""}
                    for col in df.columns
                ]

                return jsonify({'org_unit': org_unit, 'datasets': datasets, 'columns': schema, 'data_elements': all_data_elements, 'indicators': all_indicators})

            except (requests.exceptions.RequestException, ValueError, KeyError) as ex:
                return make_response(jsonify({'error': str(ex), 'status':500}), 500)

        if type_of_process == "fetch_data_structure":
            
            username = data_json.get("username")
            password = data_json.get("password")
            base_url = data_json.get("url").rstrip('/')
            auth = HTTPBasicAuth(username=username, password=password)
            # Handle data fetching process
            data = data_json

            # save the connection information
            extras = {}
            
                # dataelements and indicators
            dx = data.get("dx")
            ou = data.get("ou")
            start_date = data.get("start_date")
            period_type = data.get("period_type")
            
            mapping_org_column = data_json.get("mapping_org_column")
            extras["dx"] = dx
            extras["ou"] = ou
            extras["start_date"] = start_date
            extras["period_type"] = period_type
            extras["mapping_org_column"] = mapping_org_column

            # check if the connection already exists
            connection = Connection.query.filter_by(
                host=base_url,
                username=username,
                connection_type='dhis2',
                extras=extras
            ).first()



            if connection:
                # update details of the existing connection
                connection.last_synced_at = start_date
                connection.mapping_id = data.get("mapping_id")
                connection.extras = extras
                connection.status = data.get("status")
                connection.updated_by = current_user.id
                connection.updated_at = datetime.datetime.now(datetime.timezone.utc)
                connection.password = password
                db.session.commit()


            else:
    
                connection = Connection(
                    host=base_url,
                    username=username,
                    password=password,
                    connection_type='dhis2',
                    extras=extras,
                    status=data.get("status"),
                    created_by=data.get("created_by"),
                    mapping_id=data.get("mapping_id"),
                    last_synced_at=start_date
                )
                db.session.add(connection)
                db.session.commit()

            # task = fetch_dhis_dataframe.delay(connection)
            # return make_response(jsonify({"task_id": task.id}), 202)

            current_app.extensions["scheduler_service"].create_job(
                name=f"Fetch DHIS2 Data for Connection {connection.host}",
                task_name="sync_dhis2_data('connection_id')",
                trigger_type="date",
                schedule_config={
                        "run_date": (
                            datetime.datetime.now(datetime.timezone.utc)
                            + datetime.timedelta(seconds=60)
                        ).isoformat()
                    },
                timezone_name="UTC",
                arguments={"connection_id": connection.id}
            )


         
            return make_response(jsonify(
                {
                    "message": f"DHIS2 data fetch job created for connection {connection.host}. The data will be fetched in the background.",
                }
            ), 200)

            mapping_id = data_json.get("mapping_id")
            mapping_org_column = data_json.get("mapping_org_column")
            dx = data_json.get("dx")
            ou = data_json.get("ou")
            period_type = data_json.get("period_type")
            raw_start_date = data_json.get("start_date")
            start_date = datetime.datetime.fromisoformat(
                raw_start_date.replace("Z", "+00:00")
            ).strftime("%Y-%m-%d")

            period = to_dhis2_period(start_date, period_type)

            # period_ranges = get_dhis2_periods_range(start_date, period_type)
    

            dimensions_query = f'dimension=dx:{dx}' if dx else ''
            org_unit_query = f'dimension=ou:{ou}' if ou else ''
            period_query = f'dimension=pe:{period}' if period else ''

            url = base_url + f'/api/analytics.json?{dimensions_query}&{org_unit_query}&{period_query}&showHierarchy=false&hierarchyMeta=false&includeMetadataDetails=true&includeNumDen=true&skipRounding=false&outputIdScheme=NAME'  # Example endpoint for fetching data structure
            # Perform data fetching logic here
            response = requests.get(url, auth=auth)

            df = convert_dhis2_to_dataframe(response.json())

            print("Fetching data from URL:", url)

            if response.status_code == 200:
                return make_response(jsonify(df.to_dict(orient='records')), 200)
            else:
                return jsonify({'error': 'Failed to fetch data structure', 'status': response.status_code})


        if type_of_process == "sync_now":
            # check if connection id was passed
            connection_id = data_json.get("connection_id", None)
            # get the connections from the database#
            connection = Connection.query.filter_by(id=connection_id).first() 
            if not connection:
                return make_response(jsonify({'error': 'Connection not found', 'status': response.status_code}), 400)

            if connection_id:
                current_app.extensions["scheduler_service"].create_job(
                    name=f"Fetch DHIS2 Data for Connection {connection.host}",
                    task_name="sync_dhis2_data('connection_id')",
                    trigger_type="date",
                    schedule_config={
                            "run_date": (
                                datetime.datetime.now(datetime.timezone.utc)
                                + datetime.timedelta(seconds=60)
                            ).isoformat()
                        },
                    timezone_name="UTC",
                    arguments={"connection_id": connection_id}
                )

                return make_response(jsonify({ 'message': 'success'}),200)
            else:
                return make_response(jsonify({'error': 'Failed to sync data', 'status': response.status_code}), 400)


                


        return {"message": "POST request received at DHISResource", "data": data}
