# BrewNest Django backend

Django Admin manages the Persian QR menu. Django REST Framework serves the versioned public catalog. PostgreSQL is the database in development, tests, and production.

## Windows development

Follow the [root setup and startup commands](../README.md#windows-development) to run the Django website and Admin. The project keeps its original settings, app packages, and environment file under `backend/`. The versioned REST API shares the catalog publication rules with the customer site.

### New local PostgreSQL cluster

Use this setup for a fresh local cluster. Run `initdb` once in a new directory. It prompts for the cluster administrator's password. The following example uses 55432 so a PostgreSQL service on 5432 can run independently. Keep `postgres.exe` running in a separate PowerShell window.

```powershell
$pgBin = 'C:\Program Files\PostgreSQL\18\bin'
$pgData = Join-Path $env:LOCALAPPDATA 'BrewNest\PostgreSQL18'
& "$pgBin\initdb.exe" -D $pgData -U postgres -A scram-sha-256 -W --encoding=UTF8 --locale=C
& "$pgBin\postgres.exe" -D $pgData -h 127.0.0.1 -p 55432
```

In another PowerShell window, connect as that cluster's administrator. Use the same binary directory and port as above.

```powershell
& 'C:\Program Files\PostgreSQL\18\bin\psql.exe' -h 127.0.0.1 -p 55432 -U postgres -d postgres -W
```

```sql
CREATE ROLE brewnest_dev LOGIN CREATEDB;
\password brewnest_dev
CREATE DATABASE brewnest OWNER brewnest_dev;
\q
```

Use the selected database and role in the ignored `backend/.env`. `CREATEDB` allows Django's local test runner to create its separate test database. The `seed_demo` command requires demo mode and skips existing records. Demo recipes, declarations, prices, address, and opening hours require café review.

## Staff access

The migration creates the **Café managers** group. In Admin, a superuser creates individual staff users, enables staff status, assigns the group, and sets a strong password. The group can manage menu and café content, including ingredient, allergen, and product image assignments. Its permissions exclude user or group administration, superuser status, and deletion of the café profile. Stable category, product, ingredient, and allergen slugs are read-only after creation in Admin. Enter a Latin slug manually when prepopulation from Persian text leaves it blank.

Price, availability, and publication are independent fields. Publishing a product makes it eligible for the customer site and API when its parent category is published. Keeping an unavailable product published exposes its availability flag. Review allergen declarations with the kitchen before marking them reviewed. A reviewed record with an empty list means no allergens were declared in that review.

## Relationships and operational rules

- A category protects its products from accidental category deletion. Move or remove the products first.
- Each product owns ordered ingredient assignments, allergen assignments, and secondary photos. Deleting the product deletes its assignments and secondary photo records. Ingredient and allergen records are protected while assigned to a product.
- The café profile is a singleton with ID 1. Its hours are contained in the profile. A superuser deleting the profile also deletes its hours. Gallery images are independent.
- Opening hours accept one same-day interval or one closed record per weekday, ordered Saturday through Friday. Use the public note for schedule exceptions. Split shifts and overnight intervals would require an explicit schedule model change.
- Public ordering uses `display_order` with a stable slug or primary key as a tie-breaker. When a file is replaced, its new UUID path prevents collision and cache reuse. Files previously referenced by records remain in storage so cleanup and retention can be managed separately.

## Test commands

Run from the repository root with the development virtual environment activated.

```powershell
python -m pip check
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py test --noinput
```

The test runner creates a separate PostgreSQL database prefixed with `test_`. Upload tests use temporary media directories. It covers the manager's Admin price, availability, publication, and image changes through the website and API.

## Production deployment

Set `DJANGO_SETTINGS_MODULE=config.settings.production` in the deployment environment. Use a high-entropy secret, explicit allowed hosts, and explicit HTTPS trusted origins where needed. Production rejects debug mode and wildcard hosts. Keep session and CSRF cookies HTTPS-only. Enable the forwarded-protocol setting only behind a trusted proxy that strips and sets the incoming header. Terminate TLS at the proxy, validate hosts there, and rate-limit Admin login. Use individual staff credentials.

HSTS applies to the deployment host by default. Review the Django deployment warnings about subdomains and preloading against your DNS and HTTPS coverage. Enable `DJANGO_HSTS_INCLUDE_SUBDOMAINS` only if all affected subdomains require HTTPS. Enable `DJANGO_HSTS_PRELOAD` only after deciding to opt into browser preloading.

Use a backed-up PostgreSQL instance with TLS verification and scoped roles. Set `POSTGRES_SSLROOTCERT` when the service uses a private CA. Give migration credentials schema privileges and give the runtime role the required application permissions. Use a production WSGI or ASGI server and serve the output of `python manage.py collectstatic --noinput` through the proxy or static hosting. Run `manage.py check --deploy --settings=config.settings.production` with the deployment's environment.

Set `DJANGO_MEDIA_ROOT` to an absolute, backed-up persistent volume shared by the app and the media-serving layer. Set `DJANGO_MEDIA_URL` to the HTTPS base URL of a dedicated media origin. Serve JPEG, PNG, and WebP with accurate MIME types, no script execution, and `X-Content-Type-Options: nosniff`. Use a separate site origin for untrusted uploaded content. Django only serves local media in development. Production can move to object storage by configuring a Django storage backend and updating the serving URL. The current backend uses a persistent filesystem contract. Files with previously public URLs stay accessible until a storage retention or removal operation removes them.

Uploads are capped at 8 MiB and 20 megapixels. The application rejects animated images, mismatched extensions, and invalid image contents. Configure a proxy body limit that accommodates valid multipart uploads and measure memory and disk usage at your expected staff concurrency. Back up the media volume and database together. Review orphaned files separately from application deletes.

Demo seeds are disabled in production, and public production queries exclude sample records. Create or import café-approved data through a controlled publication workflow. The public website queries PostgreSQL through Django. The REST endpoints remain available for independent clients. The Admin café record has separate optional fields for the homepage photograph and logo, alongside the existing café-scene photograph.

See the [API contract](API.md) and [full-stack Windows setup](../README.md#windows-development).
