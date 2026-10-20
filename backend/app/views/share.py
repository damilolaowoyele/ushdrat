from app.models.core import TeamShare, UserShare
from flask import request, jsonify, make_response
from flask_restful import Resource, reqparse
from app.extensions import db
from flask_login import login_required
from app.extensions import cache


# Example in-memory storage for demonstration
DATASET_SHARES = []

class ShareResource(Resource):

    @login_required
    @cache.cached(timeout=60, query_string=True)
    def get(self):
        """Return all dataset shares."""
        item_id = request.args.get('item_id', type=int)
        if not item_id:
            return {'message': 'item_id parameter is required'}, 400
        
        item_type = request.args.get('item_type', type=str)

        # get all the user share
        user_shares = UserShare.query.filter_by(item_id=item_id, item_type=item_type).all()
        team_shares = TeamShare.query.filter_by(item_id=item_id, item_type=item_type).all()

        # convert user_shares to_dict
        result = [user_share.to_dict() for user_share in user_shares]
        return make_response(jsonify({'users_share': result, 'teams_share': [team_share.to_dict() for team_share in team_shares]}), 200)

    @login_required
    def post(self):
        """Create a new dataset share."""
        data = request.get_json()
        users_share = data.get('shared_with_users')
        teams_share = data.get('shared_with_teams')
        
        u_shares = []
        # convert users_share to DatasetUser instances
        for user_share in users_share:
            # check if the user_id is in UserShare
            existing_share = UserShare.query.filter_by(
                item_id=user_share['item_id'],
                item_type=user_share['item_type'],
                user_id=user_share['user_id']
            ).first()
            if existing_share:
                # If it exists, update the role
                existing_share.role = user_share['role']
            else:
                # If it doesn't exist, create a new instance
                share_data = UserShare()
                share_data.item_id = user_share['item_id']
                share_data.item_type = user_share['item_type']
                share_data.user_id = user_share['user_id']
                share_data.role = user_share['role']
                u_shares.append(share_data)

        # check if u_shares is not empty
        if u_shares:
            db.session.bulk_save_objects(u_shares)
            db.session.commit()

        t_shares = []
        for team_share in teams_share:
            existing_share = TeamShare.query.filter_by(
                item_id=team_share['item_id'],
                item_type=team_share['item_type'],
                team_id=team_share['team_id']
            ).first()
            if existing_share:
                # If it exists, update the role
                existing_share.role = team_share['role']
            else:
                # If it doesn't exist, create a new instance
                share_data = TeamShare()
                share_data.item_id = team_share['item_id']
                share_data.item_type = team_share['item_type']
                share_data.role = team_share['role']
                share_data.team_id = team_share['team_id']
                t_shares.append(share_data)

        # check if t_shares is not empty
        if t_shares:
            db.session.bulk_save_objects(t_shares)
            db.session.commit()

        return {'share': {'users': [u_share.to_dict() for u_share in u_shares], 'teams': [t_share.to_dict() for t_share in t_shares]}}, 201

    def delete(self):
        """Delete a dataset share by id."""
        share_id = request.args.get('id', type=int)
   
        return {'message': f'Dataset share {share_id} deleted'}, 200