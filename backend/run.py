import sys
sys.dont_write_bytecode = True
from app import create_app
from app.extensions import db
from sqlalchemy.sql import text

# Create the app using the factory pattern defined in app/__init__.py and run the app
if __name__ == '__main__':
    app = create_app()
    # with app.app_context():
    #     db.create_all()

    #     # Execute raw SQL to create the GIN index

    
    # The reloader creates a second process, which cannot safely share the
    # persistent APScheduler job store with the first process.
    app.run(debug=True, port=5080, host='0.0.0.0')