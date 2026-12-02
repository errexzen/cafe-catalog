from .base import *  # noqa: F403

DEBUG = env.bool("DJANGO_DEBUG", default=True)
ALLOWED_HOSTS = env.list(
    "DJANGO_ALLOWED_HOSTS", default=["localhost", "127.0.0.1", "[::1]"]
)
SERVE_LOCAL_MEDIA = DEBUG
ALLOW_DEMO_CONTENT = env.bool("DJANGO_ALLOW_DEMO_CONTENT", default=True)
