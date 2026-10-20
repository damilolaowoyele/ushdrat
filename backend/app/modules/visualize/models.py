from app.extensions import db
from app.commons.base_model import BaseModel
from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, JSON, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import uuid
from sqlalchemy.dialects.postgresql import JSONB

class Chart(db.Model):
    __tablename__ = "chart"

    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    dataset_id = Column(Integer, ForeignKey("dataset.id"), nullable=False)
    data = Column(JSON, nullable=False) 
    dimensions = Column(JSON, nullable=True)  
    metrics = Column(JSON, nullable=True)     
    filters = Column(JSON, nullable=True)     
    options = Column(JSON, nullable=True)     
    uid = Column(String, nullable=False, unique=True, default=lambda: str(uuid.uuid4())) 
     # Unique identifier for the chart
    is_public = Column(Boolean, default=False)  # Indicates if the chart is public
    created_at = Column(DateTime, default=datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=datetime.now(timezone.utc), onupdate=datetime.now(timezone.utc))
    chart_type = Column(JSON, nullable=True)  # Stores string[] as JSON
    created_by = Column(Integer, ForeignKey("user.id"), nullable=False) 
    updated_by = Column(Integer, ForeignKey("user.id"), nullable=True)  

    created_by_user = relationship("User", foreign_keys=[created_by])
    updated_by_user = relationship("User", foreign_keys=[updated_by])
    # dataset = relationship("Dataset", back_populates="chart", lazy='joined')
    dataset = relationship("Dataset", foreign_keys=[dataset_id], lazy='joined')
    

    def __repr__(self):
        return f"<Chart {self.name} (ID: {self.id})>"
    
    def to_dict(self):
        dataset_dict = self.dataset.to_dict() if self.dataset else None
        if dataset_dict and "description" in dataset_dict:
            del dataset_dict["description"]
        return {
            "id": self.id,
            "name": self.name,
            "dataset_id": self.dataset_id,
            "data": self.data,
            "dimensions": self.dimensions,
            "metrics": self.metrics,
            "filters": self.filters,
            "options": self.options,
            "uid": self.uid,
            "created_at": self.created_at if self.created_at else None,
            "updated_at": self.updated_at if self.updated_at else None,
            "chart_type": self.chart_type,
            "dataset": dataset_dict,
            "created_by_user": self.created_by_user.to_dict() if self.created_by_user else None,
            "updated_by_user": self.updated_by_user.to_dict() if self.updated_by_user else None,
            "updated_by": self.updated_by,
            "created_by": self.created_by,
            "is_public": self.is_public
        }

    def __init__(self, name, dataset_id, data, dimensions=None, metrics=None, filters=None, options=None, uid=None, chart_type=None, created_by=None, updated_by=None, is_public=False, created_at=None, updated_at=None, id=None):
        self.name = name
        self.dataset_id = dataset_id
        self.data = data
        self.dimensions = dimensions if dimensions is not None else []
        self.metrics = metrics if metrics is not None else []
        self.filters = filters if filters is not None else []
        self.options = options if options is not None else {}
        self.uid = uid if uid is not None else str(uuid.uuid4())
        self.chart_type = chart_type if chart_type is not None else []
        self.created_by = created_by if created_by is not None else None
        self.updated_by = updated_by if updated_by is not None else None
        self.is_public = is_public
        self.created_at = created_at if created_at is not None else datetime.now(timezone.utc)
        self.updated_at = updated_at if updated_at else None
        self.id = id if id is not None else None

    
class Dashboard(BaseModel):
    __tablename__ = "dashboards"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    created_by = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, default=datetime.now(timezone.utc), onupdate=datetime.now(timezone.utc))
    updated_by = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=True)
    uid = db.Column(db.String, nullable=False, unique=True, default=lambda: str(uuid.uuid4()))
    charts = db.Column(JSONB, nullable=False, default=[])  # List of charts
    extra = db.Column(JSONB, nullable=True)  # Additional settings


    created_by_user = db.relationship("User", foreign_keys=[created_by])
    updated_by_user = db.relationship("User", foreign_keys=[updated_by])

    def __repr__(self):
        return f"<Dashboard {self.title} (ID: {self.id})>"
    


class FavStar(BaseModel):
    __tablename__ = "fav_stars"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    obj_id = db.Column(db.Integer, nullable=False)
    obj_type = db.Column(db.String(32), nullable=False)


    def __repr__(self):
        return f"<FavStar user_id={self.user_id} obj_id={self.obj_id} obj_type={self.obj_type}>"
