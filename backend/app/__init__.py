from pathlib import Path
import os
from dotenv import load_dotenv
from flask import Flask


def create_app(config=None):
    load_dotenv(Path(__file__).resolve().parents[1] / ".env", override=False)
    data_dir=os.getenv('LOOKBOOK_DATA_DIR','').strip()
    app = Flask(__name__,instance_path=str(Path(data_dir).resolve())) if data_dir else Flask(__name__)
    app.config.update(SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE='Lax',
                      MAX_CONTENT_LENGTH=262144)
    app.config.update(
        PERSONAL_STYLE_ENABLED=os.getenv('ENABLE_PERSONAL_STYLE', 'false').lower() == 'true',
        GEMINI_RECOMMENDATIONS_ENABLED=os.getenv('ENABLE_GEMINI_RECOMMENDATIONS', 'false').lower() == 'true',
        GEMINI_MODEL=os.getenv('GEMINI_MODEL', ''),
        GEMINI_REQUEST_LIMIT=os.getenv('GEMINI_REQUEST_LIMIT', '0'),
        SECRET_KEY=os.getenv('SECRET_KEY') or None,
        SESSION_COOKIE_SECURE=os.getenv('LOOKBOOK_HTTPS','false').lower()=='true',
        FRONTEND_DIST=os.getenv('LOOKBOOK_FRONTEND_DIST',''))
    if config:
        app.config.update(config)
        if config.get('TESTING') and 'PERSONAL_STYLE_ENABLED' not in config:
            app.config['PERSONAL_STYLE_ENABLED'] = False
        if config.get('TESTING') and 'GEMINI_RECOMMENDATIONS_ENABLED' not in config:
            app.config['GEMINI_RECOMMENDATIONS_ENABLED'] = False
    from .library_db import initialize
    initialize(app)
    from .routes.library import library
    app.register_blueprint(library, url_prefix='/api/library')
    from .routes.health import health
    app.register_blueprint(health, url_prefix="/api")
    from .routes.studio import studio
    app.register_blueprint(studio, url_prefix="/api")
    from .routes.beauty_catalog import beauty_catalog
    app.register_blueprint(beauty_catalog, url_prefix='/api')
    from .routes.clothing_catalog import clothing_catalog
    app.register_blueprint(clothing_catalog, url_prefix='/api')
    if app.config.get('FRONTEND_DIST'):
        from .routes.frontend import register_frontend
        register_frontend(app)
    return app
