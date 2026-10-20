from datetime import datetime
from app.extensions import db

class BaseModel(db.Model):
    """
    Base model that all other models will inherit.
    Provides common methods like to_dict() with exclusion support.
    """
    __abstract__ = True

    def to_dict(self, include_relationships=True, exclude=None):
        """
        Convert model instance to dictionary.

        :param include_relationships: if True, includes related objects.
        :param exclude: list of property names to exclude from the result.
        """
        exclude = exclude or []
        data = {}

        # Handle columns
        for column in self.__table__.columns:
            if column.name in exclude:
                continue
            value = getattr(self, column.name)

            # Format datetime nicely
            if isinstance(value, datetime):
                value = value.isoformat()
            data[column.name] = value

        # Handle relationships (optional)
        if include_relationships:
            for rel in self.__mapper__.relationships:
                if rel.key in exclude:
                    continue
                related_obj = getattr(self, rel.key)
                if related_obj is None:
                    data[rel.key] = None
                elif isinstance(related_obj, list):  # One-to-many
                    data[rel.key] = [obj.to_dict(exclude=exclude) for obj in related_obj]
                else:  # One-to-one
                    data[rel.key] = related_obj.to_dict(exclude=exclude)

        return data

    def __repr__(self):
        return f"<{self.__class__.__name__} {self.to_dict()}>"