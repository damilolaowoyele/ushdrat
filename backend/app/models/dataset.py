from urllib.parse import quote_plus
from app.extensions import db
from app.commons.base_model import BaseModel
from app.commons.db_encrypt import ConfiguredStringEncryptedType
from sqlalchemy import Column, Integer, Text, Date, Boolean, ForeignKey, DateTime, func, Index
from sqlalchemy.orm import relationship
from app.models.core import User
from sqlalchemy.dialects.postgresql import TSVECTOR
from datetime import datetime, timezone
import re

class Category(db.Model):
    __tablename__ = 'category'
    id = Column(Integer, primary_key=True)
    name = Column(Text, nullable=False)

    def __repr__(self):
        return f'<Category {self.name}>'

class Dataset(db.Model):
    __tablename__ = 'dataset'
    id = Column(Integer, primary_key=True)
    name = Column(Text, nullable=False)
    description = Column(Text, nullable=False)
    is_public = Column(Boolean, nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.now(timezone.utc))
    updated_at = Column(DateTime, nullable=False, default=datetime.now(timezone.utc), onupdate=datetime.now(timezone.utc))
    user_id = Column(Integer, ForeignKey('user.id'))
    user = relationship(User)
    category_id = Column(Integer, ForeignKey('category.id'), nullable=True)
    category = relationship(Category)
    source = Column(Text, nullable=True)
    slug = Column(Text, nullable=False, unique=True, index=True)
    uid = Column(Text, nullable=False, unique=True, index=True)
    deleted = Column(Boolean, nullable=False, default=False)
    connection_id = Column(Integer, ForeignKey("database_connections.id"), nullable=True)
    table_name = Column(db.String(200), nullable=True)
    data_source_type_id = Column(Integer, ForeignKey('app_lookup.id'), default=33, nullable=True)
    extras = Column(db.JSON, nullable=True)

    data_source_type = relationship('AppLookup', foreign_keys=[data_source_type_id])
    
    # chart = db.relationship("Chart", back_populates="dataset", cascade="all, delete-orphan")

    @staticmethod
    def slugify(text: str) -> str:
        """
        Convert text to a slug: lowercase, replace spaces and non-alphanumerics with hyphens.
        """
        text = text.lower()
        text = re.sub(r'[^a-z0-9]+', '-', text)
        return text.strip('-')

    @classmethod
    def generate_unique_slug(cls, base_text: str):
        """
        Generate a unique slug for a dataset based on the base_text.
        If the slug exists, append a number suffix.
        """
        base_slug = cls.slugify(base_text)
        slug = base_slug
        counter = 1
        while cls.query.filter_by(slug=slug).first():
            slug = f"{base_slug}-{counter}"
            counter += 1
        return slug

    def __repr__(self):
        return f'<{self.name}>'

    # create a method to check if a user has access to the dataset
    def has_access(self, user):
        if self.is_public:
            return True
        return self.user_id == user.id

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'is_public': self.is_public,
            'created_at': self.created_at,
            'updated_at': self.updated_at,
            'user_id': self.user_id,
            'category_id': self.category_id,
            'category': self.category.name if self.category else None,
            # 'license': self.license,
            'source': self.source,
            'slug': self.slug,
            'uid': self.uid,
            'connection_id': self.connection_id,
            'table_name': self.table_name,
            'data_source_type': self.data_source_type.to_dict() if self.data_source_type else None,
        }

class Tags(db.Model):
    __tablename__ = 'tags'
    id = Column(Integer, primary_key=True)
    name = Column(Text, nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.now(timezone.utc))
    updated_at = Column(DateTime, nullable=False, default=datetime.now(timezone.utc), onupdate=datetime.now(timezone.utc))

    def __repr__(self):
        return f'<Tag {self.name}>'

class DatasetTags(db.Model):
    __tablename__ = 'dataset_tags'
    id = Column(Integer, primary_key=True)
    dataset_id = Column(Integer, ForeignKey('dataset.id'))
    tag_id = Column(Integer, ForeignKey('tags.id'))


class DatasetFiles(db.Model):
    __tablename__ = 'dataset_files'
    id = Column(Integer, primary_key=True)
    dataset_id = Column(Integer, ForeignKey('dataset.id'))
    file_path = Column(Text, nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.now(timezone.utc))
    version_code = Column(Text, nullable=False)
    rows = Column(Integer, nullable=True, default=0)

    def __repr__(self):
        return f'<DatasetFile {self.file_path}>'
    def to_dict(self):
        return {
            'created_at': self.created_at,
            'version_code': self.version_code,
            'rows': self.rows,
            'id': self.id,
        }

class Columns(db.Model):

    __tablename__ = 'columns'
    id = Column(Integer, primary_key=True)
    name = Column(Text, nullable=False)
    data_type = Column(Text, nullable=False)
    dataset_file_id = Column(Integer, ForeignKey('dataset_files.id'))
    created_at = Column(DateTime, nullable=False, default=datetime.now(timezone.utc))
    updated_at = Column(DateTime, nullable=False, default=datetime.now(timezone.utc), onupdate=datetime.now(timezone.utc))
    description = Column(Text, nullable=True)
    hidden = Column(Boolean, nullable=False, default=False)
    expression = Column(Text, nullable=True)
    type = Column(Text, nullable=True)



    def __repr__(self):
        return f'<Column {self.name}>'
    
    def to_dict(self):
        return {
            'name': self.name,
            'data_type': self.data_type,
            'description': self.description,
            'id': self.id,
            'dataset_file_id': self.dataset_file_id,
            'created_at': self.created_at,
            'updated_at': self.updated_at,
            'hidden': self.hidden,
            'expression': self.expression,
            'type': self.type
        }


class DatasetStats(db.Model):
    __tablename__ = 'dataset_stats'
    id = Column(Integer, primary_key=True)
    dataset_id = Column(Integer, ForeignKey('dataset.id'))
    user_id = Column(Integer, ForeignKey('user.id'))
    created_at = Column(DateTime, nullable=False, default=datetime.now(timezone.utc))

    def __repr__(self):
        return f'<DatasetStat {self.value}>'


class DatasetSearch(db.Model):
    __tablename__ = 'dataset_search'
    id = Column(Integer, primary_key=True)
    dataset_id = Column(Integer,  nullable=False)
    name = Column(Text, nullable=False)
    description = Column(Text, nullable=False)
    tags = Column(Text, nullable=False)
    category = Column(Text, nullable=False)
    column_description = Column(Text, nullable=False) 
    uid = Column(Text, nullable=False)
    user_id = Column(Integer, nullable=False)
    slug = Column(Text, nullable=False)
    created_at = Column(DateTime, nullable=False)
    is_public = Column(Boolean, nullable=False, default=True)
    

    # Full-text search vector
    search_vector = Column(TSVECTOR, nullable=False)
    
    # Auto-update search_vector
    @staticmethod
    def generate_search_vector(name, description, tags, category, column_description):
        return func.to_tsvector("english", name + " " + description + " " + tags + " " + category + " " + column_description)

    # skip if app is in testing mode
    
    __table_args__ = (
        Index('dataset_search_vector_idx', 'search_vector', postgresql_using='gin'),
    )

    def __init__(self, name, description, tags, category, column_description, user_id, dataset_id, uid, slug, created_at, is_public=True):
        self.created_at = created_at
        self.slug = slug
        self.name = name
        self.user_id = user_id
        self.dataset_id = dataset_id
        self.uid = uid
        self.name = name
        self.description = description
        self.tags = tags
        self.is_public = is_public
        self.category = category
        self.column_description = column_description
        self.search_vector = self.generate_search_vector(name, description, tags, category, column_description)

    def __repr__(self):
        return f'<DatasetSearch {self.name}>'
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'tags': self.tags,
            'category': self.category,
            'column_description': self.column_description,
            'uid': self.uid
        }

class SearchHistory(db.Model):
    __tablename__ = 'search_history'
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('user.id'))
    created_at = Column(DateTime, nullable=False, default=datetime.now(timezone.utc))
    search_term = Column(Text, nullable=False)

    def __repr__(self):
        return f'<SearchHistory {self.search_term}>'
    

class DataType(db.Model):
    __tablename__ = 'data_type'
    name = Column(Text, primary_key=True)
    description = Column(Text, nullable=True)

    def __repr__(self):
        return f'<DataType {self.name}>'

    def to_dict(self):
        return {
            #'id': self.id,
            'name': self.name,
            'description': self.description
        }

    
# ---------------- Database Model ----------------
class DatabaseConnection(db.Model):
    __tablename__ = "database_connections"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    db_type = db.Column(Integer, nullable=False)
    host = db.Column(db.String(200), nullable=True)
    port = db.Column(db.Integer, nullable=True)
    username = db.Column(db.String(100), nullable=True)

    # 🔐 Encrypted password field
    password = db.Column(ConfiguredStringEncryptedType(255), nullable=True)

    database = db.Column(db.String(100), nullable=False)
    extras = db.Column(db.JSON, nullable=True)
    status = db.Column(db.Integer, default=1)
    created_at = db.Column(db.DateTime, default=datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, nullable=True)
    created_by = db.Column(db.Integer, db.ForeignKey('user.id'))
    updated_by = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)

    def __repr__(self):
        return f"<DatabaseConnection {self.name} ({self.db_type})>"

    def get_connection_uri(self):
        if self.db_type == 3:  # postgres
            return f"postgresql://{self.username}:{quote_plus(self.password)}@{self.host}:{self.port}/{self.database}"
        elif self.db_type == 4:  # mysql
            return f"mysql+pymysql://{self.username}:{quote_plus(self.password)}@{self.host}:{self.port}/{self.database}"
        elif self.db_type == 5:  # sqlite
            return f"sqlite:///{self.database}.db"
        else:
            raise ValueError("Unsupported database type")
        
    
    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "db_type": self.db_type,
            "host": self.host,
            "port": self.port,
            "username": self.username,
            # Exclude password for security reasons
            "database": self.database,
            "extras": self.extras,
            "status": self.status,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
            "created_by": self.created_by,
            "updated_by": self.updated_by,
        }



class Connection(db.Model):
    __tablename__ = "connections"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    host = db.Column(db.String(200), nullable=True)
    username = db.Column(db.String(100), nullable=True)
    password = db.Column(ConfiguredStringEncryptedType(255), nullable=True)
    connection_type = db.Column(db.String(100), nullable=False)
    extras = db.Column(db.JSON, nullable=True)
    status = db.Column(db.Integer, default=1)
    created_at = db.Column(db.DateTime, default=datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, nullable=True)
    created_by = db.Column(db.Integer, db.ForeignKey('user.id'))
    updated_by = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    last_synced_at = db.Column(db.DateTime, nullable=True)
    mapping_id = db.Column(db.Integer, db.ForeignKey('organisation_mapping.id'), nullable=True)

    mapping = db.relationship('OrganisationMapping', backref='connections', lazy=True)

    def __repr__(self):
        return f"<Connection {self.id} ({self.connection_type})>"

    def to_dict(self):
        return {
            "id": self.id,
            "connection_type": self.connection_type,
            "host": self.host,
            "username": self.username,
            "extras": self.extras,
            "status": self.status,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
            "created_by": self.created_by,
            "updated_by": self.updated_by,
            "last_synced_at": self.last_synced_at,
            "mapping_id": self.mapping_id,
            "mapping": self.mapping.to_dict() if self.mapping else None,
        }
    


class ConnectionLog(db.Model):
    __tablename__ = "connection_logs"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    connection_id = db.Column(db.Integer, db.ForeignKey('connections.id'), nullable=False)
    message = db.Column(db.Text, nullable=True)
    message_type = db.Column(db.String(50), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.now(timezone.utc))

    def __repr__(self):
        return f"<ConnectionLog {self.connection_id} ({self.message_type})>"

    def to_dict(self):
        return {
            "id": self.id,
            "connection_id": self.connection_id,
            "message": self.message,
            "message_type": self.message_type,  
            "created_at": self.created_at,
        }


class ConnectionLogFailed(db.Model):
    __tablename__ = "connection_logs_failed"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    connection_log_id = db.Column(db.Integer, db.ForeignKey('connection_logs.id'), nullable=False)
    failed_reason = db.Column(db.Text, nullable=False)
    failed_data = db.Column(db.JSON, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.now(timezone.utc))


    def __repr__(self):
        return f"<ConnectionLogFailed {self.connection_log_id}>"

    def to_dict(self):
        return {
            "id": self.id,
            "connection_log_id": self.connection_log_id,
            "failed_reason": self.failed_reason,
            "failed_data": self.failed_data,
            "created_at": self.created_at,
        }
    