from app.models.core import UserTokens
from flask import request, jsonify
from functools import wraps


def token_required(f):
    """
    Decorator to check if the request has a valid token.
    """
    @wraps(f)
    def decorated(*args, **kwargs):
        # Check if the token is present in the request headers
        token = request.headers.get('Authorization')
        # check if its a bearer token
        if token and token.startswith('Bearer '):
            token = token.split(' ')[1]  # Extract the token part
        if not token:
            return jsonify({'error': 'Token is missing'}), 403
        user = UserTokens.query.filter_by(token=token).first()
        if not user:
            return jsonify({'error': 'Invalid token'}), 403
        kwargs['user'] = user.user_id  # Pass the user object as a keyword argument
        return f(*args, **kwargs)
    return decorated