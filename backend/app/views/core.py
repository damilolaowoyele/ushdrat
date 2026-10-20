from datetime import timedelta, timezone, datetime
import secrets
from app.commons.resource import BaseResource
from app.models.core import AppLookup, TeamUserInvite, User, Roles, UserRoles, UserTokens, LoginAttempts, Organisation, CustomRole, OrganisationUser, Team, TeamUser, FolderCategory, FolderItem
from app.commons.common_tools import serialize_model
from app.models.dataset import Dataset
from flask_login import current_user
from flask import request
from app.extensions import db



# Registering each model to a resource
class UserResource(BaseResource):
    def __init__(self):
        super().__init__(model = User, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})

class RolesResource(BaseResource):
    def __init__(self):
        super().__init__(model = Roles, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})

class UserRolesResource(BaseResource):
    def __init__(self):
        super().__init__(model = UserRoles, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})

class UserTokensResource(BaseResource):
    def __init__(self):
        super().__init__(model = UserTokens, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})
        

    def get(self, id = None):
        if id:
            # item = self.model.query.get_or_404(id)
            item = self.model.query.filter_by(id=id, user_id=current_user.id).first_or_404()
            return serialize_model(item)
        else:
            items = self.model.query.filter_by(user_id=current_user.id).all()
            
            return {
                    "items": [
                        item.to_dict() if hasattr(item, "to_dict") and callable(item.to_dict) else serialize_model(item)
                        for item in items
                    ]
                } 

    def post(self):
        data = request.get_json()
        # Automatically associate the token with the current user]
        data['user_id'] = current_user.id

        existing_token = UserTokens.query.filter_by(name=data['name']).first()
        if not existing_token:
            # create a token for the user
            token = secrets.token_hex(32)
            user_token = UserTokens(user_id=current_user.id, token=token, name=data['name'])
            user_token.expires_at = datetime.now(timezone.utc) + timedelta(days=30)  # Set expiration date
            user_token.created_at = datetime.now(timezone.utc)
            user_token.updated_at = datetime.now(timezone.utc)
            db.session.add(user_token)
            db.session.commit()

            return user_token.to_dict(), 201

        return {"message": "Token already exists"}, 409
    

    def delete(self, id):
        item = self.model.query.filter_by(id=id, user_id=current_user.id).first_or_404()
        db.session.delete(item)
        db.session.commit()
        return {"message": "Token deleted"}, 204

class LoginAttemptsResource(BaseResource):
    def __init__(self):
        super().__init__(model = LoginAttempts, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})
        


class OrganisationResource(BaseResource):
    def __init__(self):
        super().__init__(model = Organisation, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            user_initiated=True,
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})
        

class CustomRoleResource(BaseResource):
    def __init__(self):
        super().__init__(model = CustomRole, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [], 'post': ['admin'], 'put': ['admin'], 'delete': ['admin']})


class OrganisationUserResource(BaseResource):
    def __init__(self):
        super().__init__(model = OrganisationUser, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            user_initiated=True,
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})


class TeamResource(BaseResource):
    def __init__(self):
        super().__init__(model = Team, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})
        

    def post(self):
        data = request.get_json()
        team = Team(**data)
        team.created_by = current_user.id
        # get the current user's organisation
        user_org_id = db.session.query(OrganisationUser.organisation_id).filter_by(user_id=current_user.id).first()
        team.organisation_id = user_org_id[0] if user_org_id else None
        team.slug = team.name
        db.session.add(team)
        db.session.commit()
        return team.to_dict(), 201


class TeamUserResource(BaseResource):
    def __init__(self):
        super().__init__(model = TeamUser, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})
        

    # def post(self):
    #     data = request.get_json()
    #     team_user = TeamUser(team_id=data['team_id'], user_id=data['user_id'])
    #     team_user.created_by = current_user.id
    #     db.session.add(team_user)
    #     db.session.commit()

    #     return team_user.to_dict(), 201


class TeamUserInviteResource(BaseResource):
    def __init__(self):
        super().__init__(model = TeamUserInvite, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
            },
            roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})
        

    def post(self):
        data = request.get_json()
        invite = TeamUserInvite(**data)
        invite.created_by = current_user.id
        # create a token for the user
        token = secrets.token_hex(16)
        invite.token = token
        db.session.add(invite)
        db.session.commit()
        return invite.to_dict(), 201
    


class AppLookupResource(BaseResource):
    def __init__(self):
        super().__init__(model=AppLookup, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
        },
        roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})
    



class FolderCategoryResource(BaseResource):
    def __init__(self):
        super().__init__(model=FolderCategory, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
        },
        user_initiated=True,
        roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})


    def put(self, id):
        # get the folder category
        folder_category = FolderCategory.query.filter_by(id=id, created_by=current_user.id).first_or_404()
        data = request.get_json()
        folder_category.name = data.get('name', folder_category.name)
        folder_category.updated_at = datetime.now(timezone.utc)
        folder_category.updated_by = current_user.id
        db.session.commit()
        return folder_category.to_dict(), 200
     
        


class FolderItemResource(BaseResource):
    def __init__(self):
        super().__init__(model=FolderItem, login_required_endpoints={
            'get': True,  # Allow public access to GET requests
            'post': True,  # Require login for POST requests
            'put': True,   # Require login for PUT requests
            'delete': True  # Require login for DELETE requests
        },
        roles_required_endpoints={'get': [], 'post': [], 'put': [], 'delete': []})


    def get(self, id = None):
        if id:
            item = self.model.query.get_or_404(id)
            return serialize_model(item)
        else:
            # get all the user folder categories
            folder_categories = FolderCategory.query.filter_by(created_by=current_user.id).all()

            result = []
            for category in folder_categories:
                category = category.to_dict()
                node = {
                    'key': f"c-{category['id']}",
                    'title': category['name'],
                    'level': 1

                }
                items = []
                for item in FolderItem.query.filter_by(created_by=current_user.id, folder_category_id=category['id']).all(): # folder_items.filter(lambda x: x.folder_category_id == category['id']):
                    # get the folder_type
                    if category['folder_type'] == 'dataset':
                        # get the name of the dataset
                        dataset = Dataset.query.get(item.item_id)
                        if dataset:
                            items.append({
                                'key': item.id,
                                'title': dataset.name,
                                'item_id': item.item_id,
                                'level': 2

                            })

                node['children'] = items # [item.to_dict() for item in folder_items if item.folder_category_id == category['id']]
                result.append(node)
            
            # add all public datasets to a "Public Datasets" category
            public_category = {
                'key': 'public-datasets',
                'title': 'Public',
                'level': 1
            }
            public_items = []
            datasets = Dataset.query.filter_by(is_public=True).all()
            for dataset in datasets:
                public_items.append({
                    'key': dataset.id,
                    'title': dataset.name,
                    'item_id': dataset.id,
                    'level': 2

                })
            public_category['children'] = public_items
            result.append(public_category)

            return {
                "items": result
            }
