import os
from pathlib import Path
import sys

# Keep the deployed app labels and backend environment file at their existing paths.
sys.path.insert(0, str(Path(__file__).resolve().parent / "backend"))

from django.core.management import execute_from_command_line

if __name__ == "__main__":
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.development")
    execute_from_command_line(sys.argv)
