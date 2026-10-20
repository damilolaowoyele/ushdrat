import json
from app.commons.encoders import CustomJSONEncoder
from flask import request, make_response
from flask_restful import Resource
from app.models.dataset import Dataset
from app.modules.visualize.models import Chart, Dashboard
from app.extensions import db  # Assumes you have a Workspace model and db instance
from flask_login import login_required, current_user

class WorkspaceResource(Resource):
    @login_required
    def get(self):
        """Get all workspaces"""
        # get users last 5 charts
        charts = Chart.query.filter_by(created_by=current_user.id).order_by(Chart.created_at.desc()).limit(6).all()
        # get users last 6 dashboards
        dashboards = Dashboard.query.filter_by(created_by=current_user.id).order_by(Dashboard.created_at.desc()).limit(6).all()

        datasets = Dataset.query.filter_by(user_id=current_user.id).order_by(Dataset.created_at.desc()).limit(6).all()
        
      
        result = {
            "charts": charts,
            "datasets": datasets,
            "queries": [],
            "dashboards": dashboards
        }
        result = json.dumps(result, cls=CustomJSONEncoder)
        return make_response(result, 200)



# In your app initialization, you would add:
# from flask_restful import Api
# api = Api(app)
# api.add_resource(WorkspaceListResource, '/workspaces')
# api.add_resource(WorkspaceResource, '/workspaces/<int:workspace_id>')