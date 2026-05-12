import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    OPENROUTER_API_KEY = os.environ.get("OPENROUTER_API_KEY")
    QUESTIONS_FILE = os.path.join(os.path.dirname(__file__), "data", "waec_questions.json")
    DEBUG = True
