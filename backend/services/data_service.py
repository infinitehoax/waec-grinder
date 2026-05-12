import json
import os
from flask import current_app

def load_questions():
    file_path = current_app.config['QUESTIONS_FILE']
    if not os.path.exists(file_path):
        return {"subject": "Unknown", "obj": [], "theory": []}

    with open(file_path, 'r') as f:
        return json.load(f)
