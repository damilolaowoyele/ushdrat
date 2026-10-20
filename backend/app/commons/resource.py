import json
from app.commons.encoders import CustomJSONEncoder
from flask_restful import Resource, reqparse
from flask import jsonify, make_response, current_app
from app.extensions import db
from typing import Any, Dict, List, Union, Tuple
from app.commons.common_tools import serialize_model
from flask_login import login_required, current_user
from functools import wraps
from flask import request

# Custom decorator to conditionally apply login_required and role checks
def optional_login_required(login_required_endpoints, roles_required_endpoints, method_name):
    def decorator(func):
        @wraps(func)
        def decorated_function(*args, **kwargs):
            login_required_flag = login_required_endpoints.get(method_name, True)
            roles_allowed = roles_required_endpoints.get(method_name, [])

            if login_required_flag:
                if not current_user.is_authenticated:
                    return make_response(jsonify({"message": "Authentication required"}), 401)

                # Check roles if provided
                if roles_allowed:
                    # print(f"Checking roles for method {method_name}: {roles_allowed}")
                    user_roles = [role.name for role in current_user.roles]
                    # Check if the user has any of the allowed roles
                    if not any(role in user_roles for role in roles_allowed):
                        return make_response(jsonify({"message": "Forbidden: Insufficient permissions"}), 403)

                return login_required(func)(*args, **kwargs)
            else:
                return func(*args, **kwargs)

        return decorated_function
    return decorator


class BaseResource(Resource):

    def __init__(self, model, login_required_endpoints=None, roles_required_endpoints=None, user_initiated=False, individual_data_options=None, list_data_options=None) -> None:
        ''' 
        Args:
            model (Any): SQLAlchemy model.
            login_required_endpoints (dict): Flags to enable/disable login per method.
            roles_required_endpoints (dict): Roles allowed per method.
        '''
        self.model = model
        self.parser = reqparse.RequestParser()
        for column in model.__table__.columns:
            self.parser.add_argument(column.name, type=str)

        self.login_required_endpoints = login_required_endpoints or {}
        self.roles_required_endpoints = roles_required_endpoints or {}
        self.user_initiated = user_initiated
        self.individual_data_options = individual_data_options or {} # Options for individual item serialization eg {"include_relationships": False, "exclude": ["email"]}
        self.list_data_options = list_data_options or {} # Options for list item serialization eg {"include_relationships": True, "exclude": ["email"]}

    # def get(self, id: Union[int, None] = None):
    #     @optional_login_required(self.login_required_endpoints, self.roles_required_endpoints, 'get')
    #     def inner_get(self, id):
    #         if id:
    #             item = self.model.query.get_or_404(id)
    #             return serialize_model(item)
    #         else:
    #             items = self.model.query.all()
    #             return [serialize_model(item) for item in items]
    #     result = inner_get(self, id)
    #     return jsonify(result)

    def get(self, id: Union[int, None] = None):
        @optional_login_required(self.login_required_endpoints, self.roles_required_endpoints, 'get')
        def inner_get(self, id):
            

            if id:
                item = self.model.query.get_or_404(id)
                # check if item has to_dict method
                if hasattr(item, 'to_dict'):
                    return item.to_dict(**self.individual_data_options)
                return serialize_model(item)
            else:
                # Parse filter, pagination, and sort from query params
                filter_str = request.args.get('filter')
                page = int(request.args.get('page', 1))
                pagesize = int(request.args.get('pagesize', 20))
                sort = request.args.get('sort')
                search_str = request.args.get('search')
                paging = request.args.get('paging')

                if paging is not None:
                    paging = paging.lower() == 'true'
                

                query = self.model.query



                # check if user is authorized to access this resource
                if self.user_initiated:
                    # check if the model has created_by field or user_id field
                    if hasattr(self.model, 'created_by'):
                        # add created_by filter
                        query = query.filter_by(created_by=current_user.id)

                    if hasattr(self.model, 'user_id'):
                        query = query.filter_by(user_id=current_user.id)

                # Search functionality can be added here if needed
                # if search_str:
                #     # print(f"Search string: {search_str}")
                #     searches = search_str.split(',')
                #     for search in searches:
                #         if ':' in search:
                #             key, value = search.split(':', 1)
                #             column_attr = getattr(self.model, key, None)
                #             if column_attr is not None and hasattr(column_attr, '__eq__'):
                #                 query = query.filter(column_attr.ilike(f'%{value}%'))

                if search_str:
                    searches = search_str.split(',')
                    filters = []
                    for search in searches:
                        if ':' in search:
                            key, value = search.split(':', 1)
                            column_attr = getattr(self.model, key, None)
                            if column_attr is not None and hasattr(column_attr, '__eq__'):
                                print(f"Applying search filter on {key} with value {value}")
                                filters.append(column_attr.ilike(f'%{value}%'))
                    if filters:
                        from sqlalchemy import or_
                        query = query.filter(or_(*filters))

                # Filtering
                if filter_str:
                    filters = filter_str.split(',')
                    for f in filters:
                        if ':' in f:
                            key, value = f.split(':', 1)
                            column_attr = getattr(self.model, key, None)
                            if column_attr is not None and hasattr(column_attr, '__eq__'):
                                query = query.filter(column_attr == value)
                            # if hasattr(self.model, key):
                            #     query = query.filter(getattr(self.model, key) == value)

                # Sorting
                if sort:
                    # Example: created_at_desc or created_at_asc
                    if sort.endswith('_desc'):
                        sort_field = sort[:-5]
                        if hasattr(self.model, sort_field):
                            query = query.order_by(getattr(self.model, sort_field).desc())
                    elif sort.endswith('_asc'):
                        sort_field = sort[:-4]
                        if hasattr(self.model, sort_field):
                            query = query.order_by(getattr(self.model, sort_field).asc())

                if paging is not None and not paging:
                    items = query.all()
                    return {
                        "total": len(items),
                        "page": page,
                        "items": [
                            item.to_dict(**self.list_data_options) if hasattr(item, "to_dict") and callable(item.to_dict) else serialize_model(item)
                            for item in items
                        ]
                    }
                # Pagination
                items = query.paginate(page=page, per_page=pagesize, error_out=False)
                return {
                    "total": items.total,
                    "page": items.page,
                    # "pagesize": items.per_page,
                    # "items": [serialize_model(item) for item in items.items]
                    "items": [
                        item.to_dict(**self.list_data_options) if hasattr(item, "to_dict") and callable(item.to_dict) else serialize_model(item)
                        for item in items.items
                    ]
                }          

        result = inner_get(self, id)
        json_data = json.dumps(result, cls=CustomJSONEncoder) # current_app.json_provider_class().dumps(result)
        return make_response(json_data, 200)

    def post(self):
        @optional_login_required(self.login_required_endpoints, self.roles_required_endpoints, 'post')
        def inner_post(self):
            args = self.parser.parse_args()
            item = self.model(**args)
            # check if model has a boolean value and convert it to bool
            for key, value in args.items():
                if isinstance(value, str) and value.lower() in ['true', 'false']:
                    args[key] = value.lower() == 'true'

            # Set created_by and store_id if needed
            if hasattr(item, 'created_by'):
                item.created_by = current_user.id if current_user.is_authenticated else None
            db.session.add(item)
            db.session.commit()
            return make_response(jsonify(serialize_model(item)), 201)
        return inner_post(self)

    def put(self, id: int):
        @optional_login_required(self.login_required_endpoints, self.roles_required_endpoints, 'put')
        def inner_put(self, id):
            args = self.parser.parse_args()
            item = self.model.query.get_or_404(id)
            for key, value in args.items():
                # check if model has a boolean value and convert it to bool
                if isinstance(value, str) and value.lower() in ['true', 'false']:
                    value = value.lower() == 'true'
                setattr(item, key, value)
            # Update created_by and store_id if needed
            if hasattr(item, 'updated_by'):
                item.updated_by = current_user.id if current_user.is_authenticated else None
            if hasattr(item, 'updated_at'):
                from datetime import datetime, timezone
                item.updated_at = datetime.now(timezone.utc)
            db.session.commit()
            return jsonify(serialize_model(item))
        return inner_put(self, id)

    def delete(self, id: int):
        @optional_login_required(self.login_required_endpoints, self.roles_required_endpoints, 'delete')
        def inner_delete(self, id):
            item = self.model.query.get_or_404(id)
            db.session.delete(item)
            db.session.commit()
            return '', 204
        return inner_delete(self, id)