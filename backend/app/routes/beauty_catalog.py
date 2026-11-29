"""Read-only public catalogue; separate from accounts and saved looks."""
from contextlib import closing
import json
import sqlite3
from pathlib import Path
from flask import Blueprint, jsonify

beauty_catalog = Blueprint('beauty_catalog', __name__)

@beauty_catalog.get('/beauty/catalog')
def catalogue():
    path=Path(__file__).parents[1]/'data/beauty-catalog.sqlite3'
    with closing(sqlite3.connect(path.as_uri()+'?mode=ro',uri=True)) as db:
        options=[json.loads(row[0]) for row in db.execute('SELECT payload FROM options ORDER BY id')]
        count=db.execute('SELECT COUNT(*) FROM products').fetchone()[0]
    active=[r for r in options if r.get('recommendable',True)]
    return jsonify(products=count,recommendableProducts=len({r['goodsNo'] for r in active}),activeOptions=len(active),options=options,coverage='RESEARCHED_SUBSET_NOT_FULL_STORE')
