
# Utility function to serialize model instances.
def serialize_model(instance):
    """
    Convert a SQLAlchemy model instance to a dictionary.
    """
    if instance is None:
        return None
    return {c.name: getattr(instance, c.name) for c in instance.__table__.columns}