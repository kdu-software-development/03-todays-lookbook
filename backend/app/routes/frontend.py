"""Serve the built SPA and API under one origin in production."""
from pathlib import Path
from flask import abort,jsonify,send_from_directory,request


def register_frontend(app):
    root=Path(app.config['FRONTEND_DIST']).resolve()
    if not (root/'index.html').is_file():
        raise RuntimeError('Build the frontend before starting production.')

    @app.get('/')
    @app.get('/<path:path>')
    def frontend(path=''):
        if path=='api' or path.startswith('api/'):
            return jsonify(code='NOT_FOUND',message='API 경로를 확인해 주세요.'),404
        if path.startswith('.') or any(part.startswith('.') for part in Path(path).parts):
            abort(404)
        candidate=(root/path).resolve()
        if not candidate.is_relative_to(root):abort(404)
        if path and candidate.is_file():
            return send_from_directory(root,path)
        if path and (Path(path).suffix or path.startswith(('assets/','images/','fonts/'))):
            abort(404)
        return send_from_directory(root,'index.html')

    @app.after_request
    def production_headers(response):
        if request.path.startswith('/api/') or response.mimetype=='text/html':
            response.headers['Cache-Control']='no-store'
        elif request.path.startswith('/assets/') and response.status_code==200:
            response.headers['Cache-Control']='public, max-age=31536000, immutable'
        response.headers['X-Content-Type-Options']='nosniff'
        return response
