"""Local persistent library. All records are scoped to a server-owned identity."""
import json
import secrets
import sqlite3
from contextlib import closing
from pathlib import Path

from flask import current_app, g


SCHEMA = """
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users (
 id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
 recovery_hash TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS auth_sessions (
 id TEXT PRIMARY KEY, owner TEXT NOT NULL, guest_owner TEXT,
 csrf TEXT NOT NULL, expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS preferences (
 owner TEXT PRIMARY KEY, revision INTEGER NOT NULL, payload TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS recommendation_runs (
 id TEXT PRIMARY KEY, owner TEXT NOT NULL, request_key TEXT NOT NULL,
 input_hash TEXT NOT NULL, payload TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(owner,request_key)
);
CREATE TABLE IF NOT EXISTS saved_looks (
 owner TEXT NOT NULL, id TEXT NOT NULL, payload TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(owner,id)
);
CREATE TABLE IF NOT EXISTS login_attempts (
 address TEXT PRIMARY KEY, failures INTEGER NOT NULL, window_start INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS provider_requests (
 owner TEXT NOT NULL, request_key TEXT NOT NULL, input_hash TEXT NOT NULL,
 status TEXT NOT NULL, error_code TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(owner,request_key)
);
CREATE TABLE IF NOT EXISTS personal_style_runs (
 id TEXT PRIMARY KEY, owner TEXT NOT NULL, request_key TEXT NOT NULL,
 input_hash TEXT NOT NULL, payload TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(owner,request_key)
);
PRAGMA user_version=1;
"""


def connection():
    if 'library_db' not in g:
        g.library_db = sqlite3.connect(current_app.config['LIBRARY_DATABASE'], timeout=10)
        g.library_db.row_factory = sqlite3.Row
        g.library_db.execute('PRAGMA foreign_keys=ON')
    return g.library_db


def initialize(app):
    directory = Path(app.instance_path)
    directory.mkdir(parents=True, exist_ok=True)
    app.config.setdefault('LIBRARY_DATABASE', str(directory / 'lookbook.sqlite3'))
    if not app.config.get('SECRET_KEY'):
        key_file = directory / 'session.key'
        try:
            with key_file.open('x', encoding='utf-8') as stream:
                stream.write(secrets.token_hex(32))
        except FileExistsError:
            pass
        app.config['SECRET_KEY'] = key_file.read_text(encoding='utf-8')
    with closing(sqlite3.connect(app.config['LIBRARY_DATABASE'])) as db:
        version = db.execute('PRAGMA user_version').fetchone()[0]
        if version not in (0, 1):
            raise RuntimeError('지원하지 않는 룩북 DB 버전입니다. 원본을 보존하고 호환되는 앱으로 복구해 주세요.')
        db.executescript('BEGIN IMMEDIATE;\n' + SCHEMA + '\nCOMMIT;')

    @app.teardown_appcontext
    def close_database(_error):
        db = g.pop('library_db', None)
        if db is not None:
            db.close()


def canonical(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'))
