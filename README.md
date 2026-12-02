# BrewNest Café

BrewNest is a Persian, RTL digital café menu. Django renders the customer site, serves the versioned REST API, and provides the staff administration interface on the same origin. PostgreSQL stores the catalog, staff accounts, and café information.

## Windows development

Use Python 3.14 and PostgreSQL 18. Run application commands from this repository's root in PowerShell. Django serves the website, styles, fonts, and animation assets without a Node.js process or build.

### 1. Prepare Python and configure Django

```powershell
if (!(Test-Path .\backend\.venv\Scripts\python.exe)) { py -3.14 -m venv backend/.venv }
.\backend\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m pip check
if (!(Test-Path .\backend\.env)) { Copy-Item .\backend\.env.example .\backend\.env }
```

Keep the working values in the ignored `backend/.env`. For a new environment, fill the PostgreSQL settings and generate a persistent Django secret privately with `python -c 'import secrets; print(secrets.token_urlsafe(64))'`. Explicit process environment values take precedence. The root requirements file includes the pinned backend requirements.

### 2. Check PostgreSQL and migrations

This checkout uses the existing dedicated `brewnest` database on `127.0.0.1:55432`. If you use another local installation, match `backend/.env` to that server.

```powershell
$pgBin = 'C:\Program Files\PostgreSQL\18\bin'
& "$pgBin\pg_isready.exe" -h 127.0.0.1 -p 55432
python manage.py showmigrations
```

If the existing dedicated cluster is down, open a separate PowerShell window and start that cluster. Adjust the binary and data locations to match your installation. See the [PostgreSQL setup](backend/README.md#new-local-postgresql-cluster) if you need to create a fresh cluster.

```powershell
$pgBin = 'C:\Program Files\PostgreSQL\18\bin'
$pgData = Join-Path $env:LOCALAPPDATA 'BrewNest\PostgreSQL18'
& "$pgBin\postgres.exe" -D $pgData -h 127.0.0.1 -p 55432
```

Run `python manage.py migrate --noinput` if migrations are pending. To populate an intentionally fresh demo database, enable demo mode and run `python manage.py seed_demo --scope full`. Use `python manage.py createsuperuser` if the chosen database needs an administrator. The command prompts for the password.

### 3. Start and stop Django

```powershell
python manage.py runserver
```

- [Customer website](http://127.0.0.1:8000/)
- [Django Admin](http://127.0.0.1:8000/admin/)
- [Catalog API](http://127.0.0.1:8000/api/v1/categories/)

Press **Ctrl+C** in the server terminal to stop it. To run Django in the background with dependency, port, PostgreSQL, migration, and HTTP checks, use the Windows scripts instead.

```powershell
.\scripts\start-dev.ps1
.\scripts\stop-dev.ps1
```

`start-dev.ps1 -BackendPort 8001` uses an alternate HTTP port. The scripts record the PID, executable, and start time in `backend/test-artifacts/local-dev/`, alongside the server logs. The stop script acts only on matching recorded processes. Manage PostgreSQL separately.

## Routes and catalog publication

| Path | Page |
|---|---|
| `/` | Café home and four-stage coffee sequence |
| `/menu/` | Published categories and Persian product search |
| `/menu/<slug>/` | Published products in the category |
| `/product/<slug>/` | Price, photos, ingredients, allergen review, and availability |
| `/story/` | Café introduction and story |
| `/gallery/` | Published photos |
| `/contact/` | Address, links, phone, and opening hours |

Django redirects the old slashless URLs. Public views read PostgreSQL through shared ORM queries. Refresh an open page to see newly saved Admin changes. Published products can remain visible as unavailable. Unpublished products and categories return 404. Search uses `/menu/?q=...` and accepts Persian and Arabic forms of the same letters.

`templates/` contains the pages and shared components. `static/` contains CSS, vanilla JavaScript, the fonts and icon sprite, and the original GSAP and ScrollTrigger files. Django serves the original photos in `public/images/` under `/static/images/`. Staff uploads use `DJANGO_MEDIA_ROOT` and `DJANGO_MEDIA_URL`. See the [API contract](backend/API.md) and [production deployment notes](backend/README.md#production-deployment).

## Checks

```powershell
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py test --noinput
python manage.py collectstatic --noinput
```

Run the test suite with a development PostgreSQL role permitted to create a separate test database. `collectstatic` gathers site and Admin assets for the production static host. Uploads require separate storage, backups, and media serving.

## Legacy preview and recovery

The Phase 05 Next.js implementation remains in `src/`, with its existing package manifest, lockfile, and configuration. It is an optional historical preview. If you need to run it, use its original `.env.local` settings and `npm.cmd ci` followed by `npm.cmd run dev -- -H 127.0.0.1 -p 3000`, with Django serving the REST API on port 8000. `scripts/phase05-integration.mjs` is the retired preview's integration harness. Both the preview and Django pages can read the preserved database without a data restore.

Local Phase 05.2 evidence is in `backend/test-artifacts/phase05.2/`. Keep the PostgreSQL archive and uploaded media backup private and together. Use a separate PostgreSQL database for a restore rehearsal. The migration kept `backend/config/`, app labels, migrations, and the existing environment location to preserve import paths and deployed settings. The root and backend management scripts both use the same Django project.

See the [backend setup](backend/README.md) for manager roles and the [historical visual review](docs/visual-review/README.md) for the mobile design.

## Photography

The standalone WebP files in `public/images/` were created with built-in ImageGen. The supplied concept boards informed the visual design. The [cinematic asset prompts](docs/visual-review/asset-prompts.md) cover the Persian design update.

<details>
<summary>Image generation prompts</summary>

**Homepage hero**

> Generate a standalone cinematic editorial photo for the BrewNest cafe website hero, a wide landscape image, 3:2 or wider. Closely follow the attached concept's latte panel for mood only: dark espresso-black, amber chiaroscuro, coffee brown. Frame a handcrafted very dark chocolate glazed ceramic cup with handle to the right and beautiful creamy rosetta latte art, on a dark rough warm-brown oak slab, a few realistic roasted beans scattered by it, with visible softly backlit natural steam sweeping upward in wisps. Cup and tabletop occupy lower center-right around 67% x and 69% y, steam near 65% x. The left 40% is nearly-black negative space (future HTML overlaid), and above the cup is similarly dark warm background. Tight cinematic macro full frame food photography, realistic rich warm highlights and airy steam, premium and inviting, strong readable silhouette. Absolutely no typography, logos, UI, borders, collage, phone, people, watermark, or text.

**Café interior**

> Standalone wide landscape cinematic editorial photograph of a welcoming small café in Rasht on a rainy evening. Foreground on right: dark round wood table with a small vase of yellow flowers, a candle, and an upholstered leather café chair. Amber pendant lamp hangs above. Large black steel-framed window with a cool rainy blue evening outside, shadowed espresso-brown wood interior and natural warm pendant glow. Moody, intimate, realistic photography, concept image mood for BrewNest. Keep furniture and pendant well inside edges for flexible mobile cropping. No people, lettering, signage, UI, border, or watermark.

**Menu photography**

> Generate a high-resolution 3-column by 3-row contact sheet of nine equally sized edge-to-edge independent café menu photographs. Each cell is a self-contained landscape photo with its subject centered and comfortable margin, no item crosses cell boundary. Each row has three separate images. Reading order: row 1 (1) cappuccino with rosetta foam in dark ceramic cup, (2) tall clear fluted glass iced caramel latte with amber streaks and ice, (3) crystal glass ruby-red hibiscus berry cooler with ice and raspberries. Row 2 (4) slice of dark chocolate layer cake topped with raspberries, (5) savory croissant sandwich with roasted chicken, greens and tomato, (6) single espresso in small cream demitasse. Row 3 (7) deep golden plain butter croissant on a dark ceramic plate, (8) sparkling lemon mint soda in a tall clear glass, (9) rustic sourdough grilled cheese sandwich cut into two triangles. All images real, high-end editorial café food photography with warm directional amber light, espresso-dark backgrounds and dark oak tabletops in the style of the attached BrewNest design reference. Exact equal grid, no gutters, no dividers, no text, no labels, no typography, no watermarks. Individual cells will be exported as separate assets.

</details>
