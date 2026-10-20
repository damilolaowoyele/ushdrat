from app.models.core import User
import pytest
from app import create_app
import os
from test_config import TestConfig

basedir = os.path.abspath(os.path.dirname(__file__))


@pytest.fixture(scope='session')
def new_user():
    '''
    Fixture that creates a new User object
    '''

    user = User()
    user.username = 'testuser'
    user.email = 'testuser@email.com'
    user.set_password('testpassword')
    return user


@pytest.fixture(scope='session')
def test_client(test_app):
    '''
    Fixture that creates a test client for the Flask application
    '''

    with test_app.test_client() as test_client:
        yield test_client

@pytest.fixture(scope="session")
def test_app():
    """Fixture to create the Flask app instance for testing."""
    
    app = create_app(config_class=TestConfig)
    return app

@pytest.fixture(scope='session')
def init_database(test_app):
    '''
    Fixture that creates the database tables
    '''
    with test_app.app_context():
        from app.extensions import db
        db.create_all()
        yield db
        db.drop_all()

@pytest.fixture(scope='session')
def load_users(init_database):
    """Fixture to load demo users into the database before each test."""

    demo_users = [
        
    ]
    user1 = User(username="testuser", password="securepassword")
    user1.set_password("securepassword")
    demo_users.append(user1)

    user2 = User(username="admin", password="adminpass")
    user2.set_password("adminpass")
    demo_users.append(user2)

    init_database.session.add_all(demo_users)
    init_database.session.commit()

@pytest.fixture
def mock_current_user(monkeypatch):
    monkeypatch.setattr('app.views.hub_api.current_user', User())