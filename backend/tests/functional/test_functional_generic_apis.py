base_end_point = '/api/v1'
end_points = [
    f"{base_end_point}/user_roles",
    f"{base_end_point}/user_tokens",
    f"{base_end_point}/login_attempts",
    f"{base_end_point}/datasets",
    f"{base_end_point}/dataset_files",
    f"{base_end_point}/columns",
    f"{base_end_point}/dataset_stats",
    f"{base_end_point}/tags",
    f"{base_end_point}/dataset_tags",
    f"{base_end_point}/search_history",
]

def test_end_points_get(test_client, init_database):
    
    count = 0
    for end_point in end_points:
        response = test_client.get(end_point)
        assert response.status_code == 200
        assert response.json == []
        count += 1
    assert count == len(end_points)
    assert response.status_code == 200
    # assert response.json == {"message": "success"}
