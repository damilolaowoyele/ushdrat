from app.models.core import User


def test_new_user():
    '''
    GIVEN a User model
    WHEN a new User is created
    THEN check the username, email, and password fields are defined correctly
    '''

    user = User()
    user.username = 'testuser'
    user.email = 'testuser@email.com'
    user.set_password('testpassword')

    assert user.username == 'testuser'
    assert user.email == 'testuser@email.com'
    assert user.check_password('testpassword')


def test_user_with_fixture(new_user):
    '''
    GIVEN a User model
    WHEN a new User is created
    THEN check the username, email, and password fields are defined correctly
    '''

    assert new_user.username == 'testuser'
    assert new_user.email == 'testuser@email.com'
    assert new_user.check_password('testpassword')