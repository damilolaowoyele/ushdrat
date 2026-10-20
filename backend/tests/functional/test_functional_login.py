

def test_user_login_post(test_client, init_database, load_users):
    '''
    GIVEN a Flask application
    WHEN the '/login' page is requested (POST)
    THEN check the response is valid
    '''

    # write a test that logs in a user
    response = test_client.post('/login', json={
        'username':'testuser',
        'password':'securepassword'
    })
    assert response.status_code == 200


def test_login_failure(test_client, init_database, load_users):
    """Test login failure with invalid credentials."""
    response = test_client.post(
        "/login",
        json={"username": "wronguser", "password": "wrongpassword"}
    )
    assert response.status_code == 401
    assert response.json["message"] == "Invalid credentials"


def test_login_missing_fields(test_client, init_database, load_users):
    """Test login failure when fields are missing."""
    response = test_client.post("/login", json={"username": "testuser"})
    assert response.status_code == 400
    assert response.json["message"] == "Missing fields"