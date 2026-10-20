import io
import json
import uuid
from datetime import datetime

def test_post(test_client, init_database, mock_current_user, monkeypatch):
    # Mock request data
    data = {
        'name': 'Test Dataset',
        'description': 'Test Description',
        'is_public': True,
        'license': 'MIT',
        'source': 'Test Source',
        'slug': 'test-dataset',
        'user_id': 1,
        'category_id': 1,
        'tags': ['tag1', 'tag2'],
        'uid': str(uuid.uuid4()),
        'columns': [{'name': 'column1', 'data_type': 'integer'}, {'name': 'column2', 'data_type': 'integer'}]
    }
    file = (io.BytesIO(b"some initial text data"), 'test_file.csv')

    # Mock file save
    def mock_save(self, filepath):
        pass

    monkeypatch.setattr('werkzeug.datastructures.FileStorage.save', mock_save)

    # Send POST request
    response = test_client.post('/api/v1/hub_api', data={
        'file': file,
        'json': json.dumps(data)
    }, content_type='multipart/form-data')

    # Verify the response
    assert response.status_code == 200
    response_data = response.get_json()  # Get the JSON data from the response
    print("Response data - ", response_data) #print the json data.
    assert 'id' in response_data
    assert 'name' in response_data
    assert response_data['name'] == 'Test Dataset'