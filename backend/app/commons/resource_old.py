from flask_restful import Resource, reqparse
from flask import jsonify
from app.extensions import db
from typing import Any, Dict, List, Union, Tuple
from app.commons.common_tools import serialize_model
from flask_login import login_required, current_user
from functools import wraps


# Custom decorator to conditionally apply login_required
def optional_login_required(login_required_endpoints, method_name):
    def decorator(func):
        @wraps(func)
        def decorated_function(*args, **kwargs):
            if login_required_endpoints.get(method_name, True): #True by default
                if not current_user.is_authenticated:
                    return jsonify({"message": "Authentication required"}), 401
                return login_required(func)(*args, **kwargs) #apply login_required if needed
            else:
                return func(*args, **kwargs) #skip login_required

        return decorated_function
    return decorator

# Base resource class to be inherited by all resources in the application
class BaseResource(Resource):

    def __init__(self, model, login_required_endpoints=None) -> None:
        ''' 
        Constructor to initialize the model and parser for the resource.

        Args:
            model (Any): The SQLAlchemy model to be used for CRUD operations.
            login_required_endpoints(dict): dict to enable/disable login_required.
        '''

        self.model = model
        self.parser = reqparse.RequestParser()
        for column in model.__table__.columns:
            self.parser.add_argument(column.name, type=str)
        if login_required_endpoints is None:
            self.login_required_endpoints = {}
        else:
            self.login_required_endpoints = login_required_endpoints

    # def get(self, id: Union[int, None] = None) -> Union[Dict[str, Any], List[Dict[str, Any]]]:
    #     '''
    #     Handles GET request.
    #     '''
    #     @optional_login_required(self.login_required_endpoints)
    #     def inner_get(self, id):
    #         print("items")
    #         if id:
    #             item = self.model.query.get_or_404(id)
    #             return jsonify(serialize_model(item))
    #         else:
    #             items = self.model.query.all()
    #             return jsonify([serialize_model(item) for item in items])
    #     return inner_get(self,id)
    def get(self, id: Union[int, None] = None) -> Union[Dict[str, Any], List[Dict[str, Any]]]:
        '''
        Handles GET request.
        '''
        @optional_login_required(self.login_required_endpoints, 'get')
        def inner_get(self, id):
            if id:
                item = self.model.query.get_or_404(id)
                return serialize_model(item)
            else:
                items = self.model.query.all()
                return [serialize_model(item) for item in items]
        result = inner_get(self, id)
        return jsonify(result)

    def post(self) -> Tuple[Dict[str, Any], int]:
        '''
        Handles POST request.
        '''
        @optional_login_required(self.login_required_endpoints, 'post')
        def inner_post(self):
            args = self.parser.parse_args()
            item = self.model(**args)
            db.session.add(item)
            db.session.commit()
            return jsonify(serialize_model(item)), 201
        return inner_post(self)

    def put(self, id: int) -> Dict[str, Any]:
        '''
        Handles PUT request.
        '''
        @optional_login_required(self.login_required_endpoints, 'put')
        def inner_put(self, id):
            args = self.parser.parse_args()
            item = self.model.query.get_or_404(id)
            for key, value in args.items():
                setattr(item, key, value)
            db.session.commit()
            return jsonify(serialize_model(item))
        return inner_put(self, id)

    def  delete(self, id: int) -> Tuple[str, int]:
        '''
        Handles DELETE request.
        '''
        @optional_login_required(self.login_required_endpoints, 'delete')
        def inner_delete(self, id):
            item = self.model.query.get_or_404(id)
            db.session.delete(item)
            db.session.commit()
            return '', 204
        return inner_delete(self, id)


# Base resource class to be inherited by all resources in the application
class BaseResource1(Resource):

    def __init__(self, model) -> None:
        ''' 
        Constructor to initialize the model and parser for the resource.

        Args:
            model (Any): The SQLAlchemy model to be used for CRUD operations.
        '''

        self.model = model
        self.parser = reqparse.RequestParser()
        for column in model.__table__.columns:
            self.parser.add_argument(column.name, type=str)

    def get(self, id: Union[int, None] = None) -> Union[Dict[str, Any], List[Dict[str, Any]]]:
        '''
        Handles GET request.

        Args:
            id (Union[int, None], optional): The ID of the resource to retrieve. Defaults to None.

        Returns:
            Union[Dict[str, Any], List[Dict[str, Any]]]: JSON response containing the requested resource(s).
        '''
        if id:
            item = self.model.query.get_or_404(id)
            return jsonify(serialize_model(item))
        else:
            items = self.model.query.all()
            return jsonify([serialize_model(item) for item in items])

    def post(self) -> Tuple[Dict[str, Any], int]:
        '''
        Handles POST request.

        Returns:
            Tuple[Dict[str, Any], int]: JSON response containing the created resource and HTTP status code.
        '''
        args = self.parser.parse_args()
        item = self.model(**args)
        db.session.add(item)
        db.session.commit()
        return jsonify(serialize_model(item)), 201

    def put(self, id: int) -> Dict[str, Any]:
        '''
        Handles PUT request.

        Args:
            id (int): The ID of the resource to update.

        Returns:
            Dict[str, Any]: JSON response containing the updated resource.
        '''
        args = self.parser.parse_args()
        item = self.model.query.get_or_404(id)
        for key, value in args.items():
            # check if the type of original value is boolean, if so convert the value to boolean
            if isinstance(getattr(item, key), bool):
                value = value.lower() == 'true' if isinstance(value, str) else value

            setattr(item, key, value)

        #check if the model has an updated_at field and update it
        if hasattr(item, 'updated_at'):
            item.updated_at = db.func.current_timestamp()
        db.session.commit()
        return jsonify(serialize_model(item))

    def  delete(self, id: int) -> Tuple[str, int]:
        '''
        Handles DELETE request.

        Args:
            id (int): The ID of the resource to delete.

        Returns:
            Tuple[str, int]: Empty response and HTTP status code.
        '''
        item = self.model.query.get_or_404(id)
        db.session.delete(item)
        db.session.commit()
        return '', 204

