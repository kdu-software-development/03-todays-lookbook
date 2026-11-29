"""Production entry point; development continues to use run.py."""
import os
from waitress import serve
from app import create_app

if __name__=='__main__':
    app=create_app()
    serve(app,host=os.getenv('HOST','0.0.0.0'),port=int(os.getenv('PORT','10000')),
          threads=4,channel_timeout=120,max_request_body_size=262144)
