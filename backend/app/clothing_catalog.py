"""Public clothing price DB, with a bundled snapshot for a new installation."""
from contextlib import closing
import json
from pathlib import Path
import sqlite3

DATA = Path(__file__).parent / 'data'
DATABASE = DATA / 'clothing-catalog.sqlite3'


def read_catalog():
    if not DATABASE.exists():
        return json.loads((DATA / 'exact-shopping.json').read_text(encoding='utf-8'))
    with closing(sqlite3.connect(DATABASE.as_uri() + '?mode=ro', uri=True)) as db:
        products = [json.loads(r[0]) for r in db.execute('SELECT payload FROM products ORDER BY id')]
    return dict(version=1, products=products)
