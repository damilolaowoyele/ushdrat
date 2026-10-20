import decimal
import json
from datetime import date, datetime
import polars as pl
from flask.json.provider import DefaultJSONProvider

class CustomJSONEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, (datetime, date)):
            return obj.isoformat()
        
        # Handle Decimal
        if isinstance(obj, decimal.Decimal):
            return float(obj)
        # Handle polars Series or DataFrame
        try:
            if isinstance(obj, pl.Series):
                return obj.to_list()
            if isinstance(obj, pl.DataFrame):
                return obj.to_dict(as_series=False)
        except ImportError:
            pass
        # Handle objects with to_dict
        if hasattr(obj, "to_dict") and callable(obj.to_dict):
            return obj.to_dict()
        # Handle sets
        if isinstance(obj, set):
            return list(obj)
        
        return super().default(obj)
    


class CustomJSONProvider(DefaultJSONProvider):
    def default(self, obj):
        return CustomJSONEncoder().default(obj)