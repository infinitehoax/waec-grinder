import subprocess
import sys
import os

if __name__ == "__main__":
    print("Starting WAEC Grinder...")
    # Add the current directory to sys.path so backend can be imported
    sys.path.append(os.path.dirname(os.path.abspath(__file__)))

    from backend.app import app
    app.run(host='0.0.0.0', port=5000, debug=True)
