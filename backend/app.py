import os
from flask import Flask
from flask_cors import CORS
from backend.config import Config
from backend.routes.api_routes import api_bp
from backend.routes.view_routes import view_bp

def create_app():
    app = Flask(__name__,
                template_folder='../frontend/templates',
                static_folder='../frontend/static')
    app.config.from_object(Config)

    CORS(app)

    app.register_blueprint(api_bp)
    app.register_blueprint(view_bp)

    return app

app = create_app()

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
