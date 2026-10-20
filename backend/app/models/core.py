from app.extensions import db
from sqlalchemy import Column, Integer, Text, String, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from werkzeug.security import generate_password_hash, check_password_hash
from flask_login import UserMixin
from datetime import datetime, timezone, timedelta
from app.commons.base_model import BaseModel

class User(db.Model, UserMixin):
    __tablename__ = 'user'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=True) #Nullable to handle OAuth only users
    password = db.Column(db.String(500), nullable=True) #Nullable to handle OAuth only users
    email = db.Column(db.String(120), unique=True, nullable=True) #Nullable to handle OAuth only users
    oauth_provider = db.Column(db.String(50), nullable=True) #e.g., 'google', 'github'
    oauth_id = db.Column(db.String(255), nullable=True) #OAuth user ID
    locked = db.Column(db.Boolean, default=False) #For account lockout
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, nullable=False, default=datetime.now(timezone.utc), onupdate=datetime.now(timezone.utc))
    # Add other user fields as needed
    first_name = db.Column(db.String(50), nullable=True)
    last_name = db.Column(db.String(50), nullable=True)

    # Relationships

    roles = db.relationship(
        'Roles',
        secondary='user_roles',
        backref=db.backref('user', lazy='dynamic'),
        lazy='dynamic'
    )

    def set_password(self, password):
        self.password = generate_password_hash(password)

    def check_password(self, password):
        if self.password: #Check if the user has a traditional password set.
            return check_password_hash(self.password, password)
        return False #OAuth users don't have passwords for this method.

    def __repr__(self):
        return f'<User {self.username if self.username else self.oauth_id}>' #Handles users without usernames

    def is_authenticated(self):
        return True

    def is_active(self):
        return True

    def is_anonymous(self):
        return False

    def get_id(self):
        return str(self.id)

    def has_traditional_login(self):
        return self.password is not None #check for password.
    
    def to_dict(self, include_relationships=True, exclude=None):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'oauth_provider': self.oauth_provider,
            'oauth_id': self.oauth_id,
            'firstName': self.first_name,
            'lastName': self.last_name,
            'roles': [role.to_dict() for role in self.roles],
            'locked': self.locked,
        }


class Roles(BaseModel):
    __tablename__ = 'roles'
    id = Column(Integer, primary_key=True)
    name = Column(Text, unique=True, nullable=False)
    description = Column(Text, nullable=False)
    created_at = Column(DateTime, nullable=False)
    updated_at = Column(DateTime, nullable=False)

    def __repr__(self):
        return f'<Role {self.name}>'


    def to_dict(self, include_relationships=True, exclude=None):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
        }


class UserRoles(BaseModel):
    __tablename__ = 'user_roles'
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('user.id'))
    role_id = Column(Integer, ForeignKey('roles.id'))
    created_at = Column(DateTime, nullable=False)
    updated_at = Column(DateTime, nullable=False)


class UserTokens(BaseModel):
    __tablename__ = 'user_tokens'
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('user.id'), nullable=False)
    token = Column(Text, nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.now(timezone.utc))
    updated_at = Column(DateTime, nullable=False, default=datetime.now(timezone.utc), onupdate=datetime.now(timezone.utc))
    expires_at = Column(DateTime, nullable=False)
    name = Column(Text, nullable=False, default="My Token")

class LoginAttempts(BaseModel):
    __tablename__ = 'login_attempts'
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('user.id'))
    ip_address = Column(Text, nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.now(timezone.utc))
    success = Column(Boolean, nullable=False)
    user_agent = Column(Text, nullable=True)




class Organisation(BaseModel):  # pylint: disable=too-few-public-methods

    """Manages the organisations ."""

    __tablename__ = "app_organisation"
    id = Column(Integer, primary_key=True)
    name = Column(String(512), nullable=False)
    active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, onupdate=datetime.now(timezone.utc), nullable=True)
    created_by = Column(Integer, ForeignKey("user.id"),nullable=False)
    updated_by = Column(Integer, ForeignKey("user.id"),nullable=True)
    slug = Column(String(36), nullable=False)
    uid = Column(String(36), nullable=False, unique=True)



class CustomRole(BaseModel):  # pylint: disable=too-few-public-methods
    """manages the roles of the individuals in an organisation"""

    __tablename__ = "app_custom_role"
    id = Column(Integer, primary_key=True)
    name = Column(String(512), nullable=False)
    active = Column(Boolean, default=True, nullable=False)
    

class OrganisationUser(BaseModel):  # pylint: disable=too-few-public-methods
    """This table links the users to the organisations."""

    __tablename__ = "app_organisation_user"
    id = Column(Integer, primary_key=True)
    organisation_id = Column(Integer, ForeignKey("app_organisation.id"),nullable=False)
    user_id = Column(Integer, ForeignKey("user.id"),nullable=False)
    active = Column(Boolean, default=True, nullable=False)
    user_role = Column(Integer, ForeignKey("app_custom_role.id"),nullable=False)
    created_at = Column(DateTime, default=datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, onupdate=datetime.now(timezone.utc), nullable=True)
    created_by = Column(Integer, ForeignKey("user.id"),nullable=False)
    updated_by = Column(Integer, ForeignKey("user.id"),nullable=True)

    user = relationship("User", foreign_keys=[user_id], backref="organisation_users")


class Team(BaseModel):
    """This table lists all the teams in the organisation."""

    __tablename__ = "app_team"
    id = Column(Integer, primary_key=True)
    organisation_id = Column(Integer, ForeignKey("app_organisation.id"),nullable=False)
    name = Column(String(512), nullable=False)
    active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, onupdate=datetime.now(timezone.utc), nullable=True)
    created_by = Column(Integer, ForeignKey("user.id"),nullable=False)
    updated_by = Column(Integer, ForeignKey("user.id"),nullable=True)
    slug = Column(String(36), nullable=False)


class TeamUser(BaseModel):
    """This table lists all the users in the team."""

    __tablename__ = "app_team_user"
    id = Column(Integer, primary_key=True)
    team_id = Column(Integer, ForeignKey("app_team.id"),nullable=False)
    user_id = Column(Integer, ForeignKey("user.id"),nullable=False)
    active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, onupdate=datetime.now(timezone.utc), nullable=True)
    created_by = Column(Integer, ForeignKey("user.id"),nullable=False)
    updated_by = Column(Integer, ForeignKey("user.id"),nullable=True)
    user_role = Column(Integer, ForeignKey("app_custom_role.id"),nullable=False)

    # dataset = relationship("Dataset", foreign_keys=[dataset_id], lazy='joined')
    #user = relationship("User", foreign_keys=[user_id], lazy="joined")
    user = relationship("User", foreign_keys=[user_id], backref="app_team_user")
    role = relationship("CustomRole", foreign_keys=[user_role], lazy="joined")

class AppLookup(BaseModel):
    """This table lists all the app lookups."""
    __tablename__ = "app_lookup"
    id = Column(Integer, primary_key=True)
    category = Column(String(256), nullable=False)
    value = Column(Text, nullable=False)
    active = Column(Boolean, default=True, nullable=False)


class TeamUserInvite(BaseModel):
    """This table lists all the user invites to the team."""

    __tablename__ = "app_team_user_invite"
    id = Column(Integer, primary_key=True)
    team_id = Column(Integer, ForeignKey("app_team.id"), nullable=False)
    email = Column(String(256), nullable=False)
    user_role = Column(Integer, ForeignKey("app_custom_role.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, onupdate=datetime.now(timezone.utc), nullable=True)
    created_by = Column(Integer, ForeignKey("user.id"), nullable=False)
    updated_by = Column(Integer, ForeignKey("user.id"), nullable=True)
    token = Column(String(128), unique=True, nullable=False)
    status = Column(Integer, default=0) 


class FolderCategory(BaseModel):
    """This table lists all the folder categories."""
    __tablename__ = "app_folder_category"
    id = Column(Integer, primary_key=True)
    name = Column(String(256), nullable=False)
    created_at = Column(DateTime, default=datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, onupdate=datetime.now(timezone.utc), nullable=True)
    folder_type = Column(String(256), nullable=False)
    created_by = Column(Integer, ForeignKey("user.id"), nullable=False)
    updated_by = Column(Integer, ForeignKey("user.id"), nullable=True)
    uid = Column(String(256), unique=True, nullable=False)


class FolderItem(BaseModel):
    """This table lists all the folder items."""
    __tablename__ = "app_folder_item"
    id = Column(Integer, primary_key=True)
    folder_category_id = Column(Integer, ForeignKey("app_folder_category.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, onupdate=datetime.now(timezone.utc), nullable=True)
    created_by = Column(Integer, ForeignKey("user.id"), nullable=False)
    updated_by = Column(Integer, ForeignKey("user.id"), nullable=True)
    item_id = Column(Integer, nullable=False)  # ID of the associated folder (e.g., dataset ID, notebook ID)

class UserShare(BaseModel):
    __tablename__ = "user_shares"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("user.id"), nullable=False)
    item_id = Column(Integer, nullable=False)  # ID of the shared item (e.g., dataset ID, chart ID)
    item_type = Column(String(32), nullable=False)  # Type of the shared item (e.g., 'dataset', 'chart')
    role = Column(Integer, nullable=False)  # Role assigned to the user (e.g., 'viewer', 'editor')
    created_at = Column(DateTime, default=datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=datetime.now(timezone.utc), onupdate=datetime.now(timezone.utc))

    user = relationship("User", foreign_keys=[user_id])

    def __repr__(self):
        return f"<UserShare user_id={self.user_id} item_id={self.item_id} item_type={self.item_type}>"
    


class TeamShare(BaseModel):
    __tablename__ = "team_shares"

    id = Column(Integer, primary_key=True)
    team_id = Column(Integer, ForeignKey("app_team.id"), nullable=False)
    item_id = Column(Integer, nullable=False)  # ID of the shared item (e.g., dataset ID, chart ID)
    item_type = Column(String(32), nullable=False)  # Type of the shared item (e.g., 'dataset', 'chart')
    role = Column(Integer, nullable=False)  # Role assigned to the team (e.g., 'viewer', 'editor')
    created_at = Column(DateTime, default=datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=datetime.now(timezone.utc), onupdate=datetime.now(timezone.utc))

    team = relationship("Team", foreign_keys=[team_id])

    def __repr__(self):
        return f"<TeamShare team_id={self.team_id} item_id={self.item_id} item_type={self.item_type}>"