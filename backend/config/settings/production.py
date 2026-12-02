from urllib.parse import urlsplit

from django.core.exceptions import ImproperlyConfigured

from .base import *  # noqa: F403

if DEBUG:
    raise ImproperlyConfigured("DJANGO_DEBUG must be false in production.")
if len(SECRET_KEY) < 50 or len(set(SECRET_KEY)) < 5 or SECRET_KEY.startswith("django-insecure-"):
    raise ImproperlyConfigured("Set a high-entropy production DJANGO_SECRET_KEY.")
if not ALLOWED_HOSTS or any("*" in host or host.startswith(".") for host in ALLOWED_HOSTS):
    raise ImproperlyConfigured("Set explicit production DJANGO_ALLOWED_HOSTS.")
if any("*" in origin or not origin.startswith("https://") for origin in CSRF_TRUSTED_ORIGINS):
    raise ImproperlyConfigured("Trusted production origins must use explicit HTTPS origins.")

MEDIA_ROOT = Path(env("DJANGO_MEDIA_ROOT"))
MEDIA_URL = env("DJANGO_MEDIA_URL")
media_location = urlsplit(MEDIA_URL)
if (
    not MEDIA_ROOT.is_absolute()
    or media_location.scheme != "https"
    or not media_location.hostname
    or not MEDIA_URL.endswith("/")
    or media_location.query
    or media_location.fragment
):
    raise ImproperlyConfigured("Use an absolute persistent media path and HTTPS media base URL.")

DATABASES["default"]["OPTIONS"]["sslmode"] = env("POSTGRES_SSLMODE", default="verify-full")
if ca_cert := env("POSTGRES_SSLROOTCERT", default=""):
    DATABASES["default"]["OPTIONS"]["sslrootcert"] = ca_cert

SECURE_SSL_REDIRECT = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_HSTS_SECONDS = env.int("DJANGO_HSTS_SECONDS", default=31536000)
SECURE_HSTS_INCLUDE_SUBDOMAINS = env.bool("DJANGO_HSTS_INCLUDE_SUBDOMAINS", default=False)
SECURE_HSTS_PRELOAD = env.bool("DJANGO_HSTS_PRELOAD", default=False)
if env.bool("DJANGO_TRUST_PROXY_HTTPS_HEADER", default=False):
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
