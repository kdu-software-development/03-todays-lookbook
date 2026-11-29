from flask import Blueprint, jsonify
from ..clothing_catalog import read_catalog

clothing_catalog = Blueprint('clothing_catalog', __name__)


@clothing_catalog.get('/clothing/catalog')
def catalog():
    response = jsonify(read_catalog())
    response.headers['Cache-Control'] = 'no-store'
    return response
