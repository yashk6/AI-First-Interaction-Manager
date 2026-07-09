import os
import sys

# Add the 'backend' directory to sys.path to allow importing the 'app' package
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.main import app
