from app import create_app

def test_home_page(test_client):
    '''
    GIVEN a Flask application
    WHEN the '/' page is requested (GET)
    THEN check the response is valid
    '''
    response = test_client.get('/')
    assert response.status_code == 200
    assert b'Welcome to the Data Hub API' in response.data
    # assert b'API Documentation' in response.data



def test_home_page_post(test_client):
    '''
    GIVEN a Flask application
    WHEN the '/' page is requested (POST)
    THEN check the response is valid
    '''

    response = test_client.post('/')
    assert response.status_code == 405
    assert b'Method Not Allowed' in response.data
