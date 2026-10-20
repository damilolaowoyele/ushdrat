import uuid
from flask import Blueprint, request, jsonify, session, redirect, url_for,current_app
from flask_login import login_user, login_required, logout_user, LoginManager
from app.models.core import FolderCategory, User, UserTokens
from app.extensions import db
import secrets
from datetime import datetime, timedelta, timezone
from app.extensions import login_manager
from app.models.core import Roles, UserRoles, LoginAttempts
from app.services.email_service import EmailService
import jwt
from flask import current_app
from flask_login import current_user

auth_blueprint = Blueprint('auth', __name__)

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))


@auth_blueprint.route('/signUp', methods=['POST'])
def register():
    from app.extensions import db

    # receive data as json
    data = request.get_json()

    if not data or "email" not in data or "password" not in data:
        return jsonify({"message": "Missing fields"}), 400
    
    # check if user already exists
    existing_user = User.query.filter_by(email=data['email']).first()
    if existing_user:
        return jsonify({"message": "User already exists"}), 400

    if data:
        username = data['email']
        password = data['password']
        first_name = data.get('firstName', '')
        last_name = data.get('lastName', '')
        user = User(username=username, email=data['email'], first_name=first_name, last_name=last_name)
        user.set_password(password)
        db.session.add(user)
        db.session.commit()

        # Generate a token and save it to the database
        token = secrets.token_hex(32) 
        user_token = UserTokens(user_id=user.id, token=token)
        user_token.expires_at = datetime.now(timezone.utc) + timedelta(days=30)  # Set expiration date
        user_token.created_at = datetime.now(timezone.utc)
        user_token.updated_at = datetime.now(timezone.utc)
        db.session.add(user_token)
        db.session.commit()

        # assign the user to the user role
        role = Roles.query.filter_by(name="user").first()
        # check if the role exists
        if not role:
            # create the user role if it does not exist
            role = Roles(name="user", description="Regular user role", created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc))
            db.session.add(role)
            db.session.commit()
        # check if the user_role already exists
        existing_user_role = db.session.query(UserRoles).filter_by(user_id=user.id, role_id=role.id).first()
        if not existing_user_role:
            user_role = UserRoles(user_id=user.id, role_id=role.id, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc))
            db.session.add(user_role)
            db.session.commit()

        # create a default folder for the user
        folder = FolderCategory(name="Default", created_by=user.id, uid =str(uuid.uuid4()), folder_type="dataset")
        db.session.add(folder)
        db.session.commit()

        return jsonify({"message": "User created successfully"})


@auth_blueprint.route('/login', methods=['POST'])
def login():
    from app.extensions import db
    # receive data as json
    data = request.get_json()

    if not data or "email" not in data or "password" not in data:
        return jsonify({"message": "Missing fields"}), 400


    if data:
        username = data['email']
        password = data['password']
        user = User.query.filter_by(username=username).first()

        if not user:
            return jsonify({"message": "User does not exist. Check your username and try again"}), 400

        # create a login attempt
        login_attempt = LoginAttempts(user_id=user.id)
        login_attempt.created_at = datetime.now(timezone.utc)
        login_attempt.ip_address = request.remote_addr
        login_attempt.user_agent = request.headers.get('User-Agent')
        login_attempt.success = False

        if user and user.check_password(password):
            login_user(user, remember=True)

            # Generate a token and save it to the database
            # get the token from the database
            user_token = UserTokens.query.filter_by(user_id=user.id).first()
            serialized_user = user.to_dict()

            login_attempt.success = True
            db.session.add(login_attempt)
            db.session.commit()
            return jsonify({"token": user_token.token, "user": serialized_user }), 200
        else:
            db.session.add(login_attempt)
            db.session.commit()
            return jsonify({"message": "Invalid credentials. Confirm your password and try again."}), 400


@auth_blueprint.route('/logout', methods=['POST'])
@login_required
def logout():
    logout_user()
    return "Logged out"





@auth_blueprint.route('/forgot-password', methods=['POST'])
def forgot_password():

    # receive data as json
    data = request.get_json()

    if not data or "email" not in data:
        return jsonify({"message": "Missing fields"}), 400
    
    # check if user already exists
    existing_user = User.query.filter_by(email=data['email']).first()
    if not existing_user:
        return jsonify({"message": "User does not exist"}), 400
    
    # generate a token that will expire in 24 hours using jwt
    token = jwt.encode({'email': data['email'], 'exp': datetime.now(timezone.utc) + timedelta(hours = 24)}, current_app.config['SECRET_KEY'], algorithm="HS256")

    action_url = f"{current_app.config['FRONTEND_URL']}/reset-password/{token}"
    support_url = ""
    product_name = current_app.config['APP_NAME']
    product_url = current_app.config['FRONTEND_URL']
    operating_system = request.user_agent.platform
    browser_name = request.user_agent.browser
    # send email to user with the token
    EmailService.send_email(
        subject="Password Reset",
        recipients=[existing_user.email],
        template_name="email/forgot_password.html",
        context={
            "action_url": action_url,
            "support_url": support_url,
            "product_name": product_name,
            "product_url": product_url,
            "operating_system": operating_system,
            "browser_name": browser_name,
            "name": existing_user.username,
            "email": existing_user.username,
            "browser_name": browser_name,
            "operating_system": operating_system,
        },
        # body=f"Click the link to reset your password: {current_app.config['FRONTEND_URL']}/reset-password/{token}"
    )
    return jsonify({"message": "Password reset email sent"}), 200

@auth_blueprint.route('/reset-password', methods=['POST'])
def reset_password():

    # receive data as json
    data = request.get_json()
    token = data.get('token')
    if not token:
        return jsonify({"message": "Missing token"}), 400

    if not data or "password" not in data:
        return jsonify({"message": "Missing fields"}), 400
    
    # check if token exists

      #ensure the token is valid                   
    token_data = jwt.decode(token,key=current_app.config['SECRET_KEY'], algorithms=["HS256"])
    # convert the exp to datetime
    token_data['exp'] = datetime.utcfromtimestamp(token_data['exp'])

    # check if the token is expired
    if token_data['exp'] < datetime.utcnow():
        return jsonify({"message": "Token expired"}), 400

    #get the user associate with the email
    user = User.query.filter_by(email=token_data['email']).first()

    if not user:
        return jsonify({"message": "User does not exist"}), 400
    
    # update the password
    user.set_password(data['password'])
    db.session.commit()

    return jsonify({"message": "Password reset successfully"}), 200

@auth_blueprint.route('/update-profile', methods=['POST'])
@login_required
def update_user_profile():
    data = request.get_json()
    print(data)
    user = User.query.filter_by(id=current_user.id).first()
    if not user:
        return {"message": "User not found"}, 404

    # Update user fields
    user.first_name = data.get("first_name", user.first_name)
    user.last_name = data.get("last_name", user.last_name)
    user.email = data.get("email", user.email)

    db.session.commit()
    return {"message": "User profile updated successfully", "data": user.to_dict()}, 200

@auth_blueprint.route('change-password', methods=['POST'])
@login_required
def change_password():
    # receive data as json
    data = request.get_json()
   

    if not data or "newPassword" not in data:
        return jsonify({"message": "Missing fields"}), 400
    
    # check if password and confirm password are the same
    if data['newPassword'] != data['confirmPassword']:
        return jsonify({"message": "Passwords do not match"}), 400
    # get the current user
    existing_user = User.query.filter_by(id=current_user.id).first()
    # check if user already exists
    # existing_user = User.query.filter_by(email=data['email']).first()
    if not existing_user:
        return jsonify({"message": "User does not exist"}), 400
    
    # update the password
    existing_user.set_password(data['newPassword'])
    db.session.commit()

    return jsonify({"message": "Password updated successfully"}), 200



