from sqlalchemy.types import TypeDecorator
from sqlalchemy_utils import StringEncryptedType
from flask import current_app
from app.extensions import db

# ---------------- Custom Encrypted Type ----------------
class ConfiguredStringEncryptedType(TypeDecorator):
    impl = db.String

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._encrypted_type = None

    @property
    def encrypted_type(self):
        if self._encrypted_type is None:
            self._encrypted_type = StringEncryptedType(
                self.impl, current_app.config["SECRET_KEY"]
            )
        return self._encrypted_type

    @encrypted_type.setter
    def encrypted_type(self, value):
        self._encrypted_type = value

    def process_bind_param(self, value, dialect):
        return self.encrypted_type.process_bind_param(value, dialect)

    def process_result_value(self, value, dialect):
        return self.encrypted_type.process_result_value(value, dialect)