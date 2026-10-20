from flask import request
from app.commons.resource import BaseResource
from flask_restful import Resource
from app.models.dataset import DatabaseConnection, Connection, ConnectionLog
from app.utils.database_utils import get_tables, get_table_schema, test_connection
from app.extensions import db

class ConnectionResource(Resource):
    # P@ssword
    def get(self, id=None):
        """Connect to the database with the given ID and get all the tables in the database"""
        # check if the name of the table is given in the request args
        data = request.args
        table_name = data.get('table_name', None)

        if id:
            connection = DatabaseConnection.query.filter_by(id=id).first()
            if not connection:
                return {"message": "Connection not found"}, 404
            
            # check the type of the connection and connect to the database
            if connection.db_type == 3:  # postgres
                conn_str = connection.get_connection_uri()
                if table_name:
                    # get the schema of the table using sqlalchemy
                    try:
                        columns = get_table_schema(conn_str, table_name,  connection.db_type)
                        return {"columns": columns}, 200
                    except Exception as e:
                        return {"message": str(e)}, 500
                try:
                    tables = get_tables(conn_str, connection.db_type)
                    return {"tables": tables}, 200
                except Exception as e:
                    return {"message": str(e)}, 500
            elif connection.db_type == 4:  # mysql
                conn_str = connection.get_connection_uri()
                if table_name:
                    # get the schema of the table using sqlalchemy
                    try:
                        columns = get_table_schema(conn_str, table_name, connection.db_type)
                        return {"columns": columns}, 200
                    except Exception as e:
                        return {"message": str(e)}, 500
                try:
                    tables = get_tables(conn_str, connection.db_type)
                    return {"tables": tables}, 200
                except Exception as e:
                    return {"message": str(e)}, 500
            elif connection.db_type in 6:  # mssql
                conn_str = connection.get_connection_uri()
                if table_name:
                    # get the schema of the table using sqlalchemy
                    try:
                        columns = get_table_schema(conn_str, table_name, connection.db_type)
                        return {"columns": columns}, 200
                    except Exception as e:
                        return {"message": str(e)}, 500
                try:
                    tables = get_tables(conn_str, connection.db_type)
                    return {"tables": tables}, 200
                except Exception as e:
                    return {"message": str(e)}, 500
            else:
                return {"message": "Database type not supported yet"}, 400
        

        return {"tables": []}, 200

    def post(self):
        """Create a new connection"""
        data = request.get_json()

        # create a connection string to test the connection
        if data.get('db_type') == 3: # postgres
            connection_string = f"postgresql://{data.get('username')}:{data.get('password')}@{data.get('host')}:{data.get('port')}/{data.get('database')}"
        elif data.get('db_type') == 4: # mysql
            connection_string = f"mysql://{data.get('username')}:{data.get('password')}@{data.get('host')}:{data.get('port')}/{data.get('database')}"
        elif data.get('db_type') == 5: # sqlite
            connection_string = f"sqlite:///{data.get('database')}"
        else:
            return {"message": "Unsupported database type"}, 400

        is_connected = test_connection(connection_string)
        
        return {"connected": is_connected}, 200


    def delete(self, connection_id):
        """Delete a connection by ID"""
        global connections
        connection = next((c for c in connections if c["id"] == connection_id), None)
        if not connection:
            return {"message": "Connection not found"}, 404
        connections = [c for c in connections if c["id"] != connection_id]
        return {"message": "Connection deleted"}, 200
    

class ConnectionLogResource(BaseResource):
    def __init__(self):
                super().__init__(model = ConnectionLog, login_required_endpoints={
                    'get': False,  # Allow public access to GET requests
                    'post': False,  # Require login for POST requests
                    'put': False,   # Require login for PUT requests
                    'delete': False  # Require login for DELETE requests
                    },
                    roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})


class ApiConnectionResource(BaseResource):

    def __init__(self):
            super().__init__(model = Connection, login_required_endpoints={
                'get': False,  # Allow public access to GET requests
                'post': False,  # Require login for POST requests
                'put': False,   # Require login for PUT requests
                'delete': False  # Require login for DELETE requests
                },
                roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})

    def post(self):
        """Create a new connection"""
        data = request.get_json()

        # the connection type 
        connection_type = data.get("connection_type")

        extras = {}
        if connection_type and connection_type == 'dhis2':
            # dataelements and indicators
            dx = data.get("dx")
            ou = data.get("ou")
            start_date = data.get("start_date")
            period_type = data.get("period_type")
            extras["dx"] = dx
            extras["ou"] = ou
            extras["start_date"] = start_date
            extras["period_type"] = period_type

        connection = Connection(
            host=data.get("host"),
            username=data.get("username"),
            password=data.get("password"),
            connection_type=connection_type,
            extras=extras,
            status=data.get("status"),
            created_by=data.get("created_by")
        )
        db.session.add(connection)
        db.session.commit()
        return connection.to_dict(), 201



    def delete(self, connection_id):
        """Delete a connection by ID"""
        connection = Connection.query.get(connection_id)
        if not connection:
            return {"message": "Connection not found"}, 404
        db.session.delete(connection)
        db.session.commit()
        return {"message": "Connection deleted"}, 200