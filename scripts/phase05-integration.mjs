import assert from "node:assert/strict";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { closeSync, openSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";

const require = createRequire(import.meta.url);
const { chromium, devices } = require(process.env.BREWNEST_PLAYWRIGHT_MODULE || "playwright");
const root = fileURLToPath(new URL("../", import.meta.url));
const app = process.env.BREWNEST_TEST_NEXT_DIR || root;
const output = path.resolve(process.env.BREWNEST_TEST_OUTPUT || "backend/test-artifacts/phase05");
const backendPort = Number(process.env.BREWNEST_TEST_DJANGO_PORT || 8000);
const frontendPort = Number(process.env.BREWNEST_TEST_NEXT_PORT || 49503);
const api = "http://127.0.0.1:" + backendPort + "/api/v1/";
const admin = "http://127.0.0.1:" + backendPort + "/admin/";
const front = "http://127.0.0.1:" + frontendPort;
const media = "http://127.0.0.1:" + backendPort + "/media/";
const pgBin = process.env.BREWNEST_PG_BIN || "C:/Program Files/PostgreSQL/18/bin";
const python = path.join(root, "backend/.venv/Scripts/python.exe");
const database = "brewnest_phase05_" + randomBytes(6).toString("hex");
const username = "phase05-cafe-manager";
const password = randomBytes(32).toString("hex");
const evidence = { checks: {}, database };
const env = {
  ...process.env,
  DJANGO_SETTINGS_MODULE: "config.settings.development",
  DJANGO_SECRET_KEY: randomBytes(40).toString("hex"),
  DJANGO_DEBUG: "true",
  DJANGO_COLORS: "nocolor",
  DJANGO_ALLOWED_HOSTS: "localhost,127.0.0.1",
  DJANGO_ALLOW_DEMO_CONTENT: "true",
  DJANGO_MEDIA_ROOT: path.join(output, database, "media"),
  DJANGO_MEDIA_URL: "/media/",
  DJANGO_API_BASE_URL: api,
  DJANGO_MEDIA_BASE_URL: media,
  POSTGRES_DB: database,
  BREWNEST_TEST_MANAGER_PASSWORD: password,
  NEXT_TELEMETRY_DISABLED: "1",
  PYTHONUTF8: "1",
};
const pg = {
  ...process.env,
  PGHOST: process.env.POSTGRES_HOST || "127.0.0.1",
  PGPORT: process.env.POSTGRES_PORT || "5432",
  PGUSER: process.env.POSTGRES_USER || "brewnest_dev",
  PGPASSWORD: process.env.POSTGRES_PASSWORD,
};

function manage(...args) {
  return execFileSync(python, ["backend/manage.py", ...args], { cwd: root, env, encoding: "utf8" });
}

function pgCommand(command, ...args) {
  return execFileSync(path.join(pgBin, command + ".exe"), args, { env: pg, encoding: "utf8" });
}

function start(program, args, cwd, name, input = "ignore") {
  const descriptor = openSync(path.join(output, name + ".log"), "a");
  try {
    return spawn(program, args, { cwd, windowsHide: true, env, stdio: [input, descriptor, descriptor] });
  } finally {
    closeSync(descriptor);
  }
}

function startDjango() {
  // Stop the interpreter through stdin even when the Windows venv launcher owns the PID.
  const command = [
    "import os, sys, threading",
    "from django.core.management import execute_from_command_line",
    "def stop_on_eof():",
    "    sys.stdin.buffer.read()",
    "    os._exit(0)",
    "threading.Thread(target=stop_on_eof, daemon=True).start()",
    "execute_from_command_line(['manage.py', 'runserver', '127.0.0.1:" + backendPort + "', '--noreload'])",
  ].join("\n");
  return start(python, ["-c", command], path.join(root, "backend"), "django", "pipe");
}

function stop(process) {
  if (!process?.pid || process.exitCode !== null) return;
  spawnSync("taskkill.exe", ["/PID", String(process.pid), "/T", "/F"], { windowsHide: true, stdio: "ignore" });
  process.unref();
}

async function stopDjango(child) {
  if (!child || child.exitCode !== null) return;
  child.stdin.end();
  for (let attempt = 0; attempt < 30 && child.exitCode === null; attempt++) await sleep(100);
  if (child.exitCode === null) {
    stop(child);
    throw new Error("Django did not stop after stdin closed.");
  }
}

async function ready(url, child) {
  for (let attempt = 0; attempt < 75; attempt++) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {}
    if (child.exitCode !== null) break;
    await sleep(350);
  }
  throw new Error("Server readiness failed at " + url);
}

async function check(name, run) {
  try {
    evidence.checks[name] = await run();
  } catch (error) {
    console.error("Failed", name);
    throw error;
  }
  console.log("Passed", name);
}

async function visit(page, route, status = 200) {
  const response = await page.goto(front + route, { timeout: 25000 });
  assert.equal(response.status(), status, route);
  return response;
}

async function checkText(locator, text) {
  await locator.getByText(text, { exact: false }).first().waitFor();
}

async function shot(page, directory, label) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.race([
      Promise.allSettled([...document.images]
        .filter((img) => img.getBoundingClientRect().top < innerHeight)
        .map((img) => img.decode())),
      new Promise((resolve) => setTimeout(resolve, 2000)),
    ]);
  });
  const image = path.join(output, directory, label + ".png");
  await page.screenshot({ path: image, caret: "initial" });
}

async function apiJSON(endpoint) {
  const response = await fetch(api + endpoint);
  assert.equal(response.status, 200, endpoint);
  return response.json();
}

async function save(page, selector = 'input[name="_save"]') {
  const url = page.url();
  const [response] = await Promise.all([
    page.waitForResponse((response) =>
      response.url() === url && response.request().method() === "POST"),
    page.locator(selector).click(),
  ]);
  if (response.status() !== 302) {
    throw new Error("Admin form rejected at " + url + ": " + await page.locator(".errorlist").allInnerTexts());
  }
  await page.waitForLoadState("domcontentloaded");
}

async function autocomplete(page, field, choice) {
  await page.locator("#id_" + field + " + .select2 .select2-selection").click();
  await page.locator(".select2-search__field").last().fill(choice);
  await page.locator(".select2-results__option").filter({ hasText: choice }).first().click();
}

async function setSlug(page, value) {
  const field = page.locator("#id_slug");
  await field.fill(value);
  // Mark the value as edited for Django's dependency-based prepopulation.
  await field.dispatchEvent("change");
  assert.equal(await field.inputValue(), value);
}

const routes = {
  home: "/", menu: "/menu", category: "/menu/coffee", product: "/product/iced-caramel-latte",
  story: "/story", gallery: "/gallery", contact: "/contact",
};
const managerCode = [
  "import os",
  "from django.contrib.auth import get_user_model",
  "from django.contrib.auth.models import Group",
  "user = get_user_model().objects.create_user(username='phase05-cafe-manager', is_staff=True, password=os.environ['BREWNEST_TEST_MANAGER_PASSWORD'])",
  "user.groups.add(Group.objects.get(name='Café managers'))",
].join("\n");

async function main() {
  for (const dir of ["after", "proof", database]) await mkdir(path.join(output, dir), { recursive: true });
  const buildIdPath = path.join(app, ".next/BUILD_ID");
  const buildId = (await readFile(buildIdPath, "utf8")).trim();
  evidence.buildId = buildId;
  let created = false;
  let django, next, browser;
  try {
    pgCommand("createdb", "--no-password", database);
    created = true;
    console.log(manage("migrate", "--noinput"));
    console.log(manage("seed_demo", "--scope", "full"));
    manage("shell", "-c", managerCode);
    const images = path.join(output, database);
    const source = path.join(root, "public/images/espresso.webp");
    const jpeg = path.join(images, "cup.jpg");
    const png = path.join(images, "cup.png");
    execFileSync(python, ["-c", "from PIL import Image; import sys; image=Image.open(sys.argv[1]).convert('RGB'); image.save(sys.argv[2]); image.save(sys.argv[3])", source, jpeg, png]);

    django = startDjango();
    await ready(api + "categories/", django);
    next = start(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(frontendPort)], app, "next");
    await ready(front + "/menu", next);
    const launch = process.env.BREWNEST_CHROME_PATH ? { executablePath: process.env.BREWNEST_CHROME_PATH } : {};
    browser = await chromium.launch(launch);
    const mobile = await browser.newContext({ ...devices["iPhone 13"], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    const page = await mobile.newPage();
    const staff = await browser.newPage({ viewport: { width: 1440, height: 975 } });
    staff.setDefaultTimeout(8500);
    page.setDefaultTimeout(8500);

    await check("API and baseline live routes", async () => {
      const endpoints = ["categories/", "categories/coffee/", "products/", "products/iced-caramel-latte/", "ingredients/", "gallery/", "cafe/"];
      await Promise.all(endpoints.map(apiJSON));
      for (const [label, route] of Object.entries(routes)) {
        await visit(page, route);
        await shot(page, "after", label);
      }
      await visit(page, "/menu/no-such-category", 404);
      await visit(page, "/product/no-such-product", 404);
      await visit(page, "/no-such-route", 404);
      return { endpoints: endpoints.length, pages: Object.keys(routes).length, invalid: 3 };
    });

    await staff.goto(admin + "login/");
    await staff.locator("#id_username").fill(username);
    await staff.locator("#id_password").fill(password);
    await staff.locator('input[type="submit"]').click();
    await staff.waitForURL(admin);

    const mainProduct = await apiJSON("products/iced-caramel-latte/");
    const edit = admin + "catalog/product/" + mainProduct.id + "/change/";
    await check("A — Admin price and name appear on mobile", async () => {
      await visit(page, routes.product);
      assert.equal(await page.locator(".product-price").innerText(), "۱۸۵٬۰۰۰ تومان");
      await staff.goto(edit);
      await staff.locator("#id_price_toman").fill("197500");
      await staff.locator("#id_name").fill("آیس لاته کارامل ویژه");
      await save(staff);
      assert.equal((await page.reload()).status(), 200);
      assert.equal(await page.locator(".product-price").innerText(), "۱۹۷٬۵۰۰ تومان");
      assert.equal(await page.locator("h1").innerText(), "آیس لاته کارامل ویژه");
      await shot(page, "proof", "admin-price-mobile");
      return { from: "۱۸۵٬۰۰۰ تومان", to: "۱۹۷٬۵۰۰ تومان", buildId };
    });

    const categorySlug = "phase05-seasonal";
    const categoryName = "نوشیدنی‌های ویژهٔ فصل با دستور تازهٔ کافه برای روزهای بارانی";
    const categoryPath = "/menu/" + categorySlug;
    await check("E — New Admin category and JPEG upload", async () => {
      await visit(page, categoryPath, 404);
      await staff.goto(admin + "catalog/category/add/");
      await staff.locator("#id_name").fill(categoryName);
      await staff.locator("#id_description").fill("قهوه‌ها و نوشیدنی‌های تازهٔ این فصل که با ترکیبات منتخب کافه آماده می‌شوند.");
      await staff.locator("#id_icon").selectOption("beverages");
      await staff.locator("#id_image").setInputFiles(jpeg);
      await staff.locator("#id_image_alt").fill("فنجان نوشیدنی فصلی");
      await staff.locator("#id_is_published").check();
      await setSlug(staff, categorySlug);
      await save(staff);
      const categories = await apiJSON("categories/");
      assert.equal(categories.results.find((item) => item.name === categoryName)?.slug, categorySlug);
      await visit(page, "/menu");
      const card = page.locator('.category-card[href="' + categoryPath + '"]');
      await card.waitFor();
      const image = await card.locator("img").getAttribute("src");
      assert.match(image, /[.]jpg$/);
      assert.equal((await fetch(image)).headers.get("content-type"), "image/jpeg");
      await visit(page, categoryPath);
      await checkText(page.locator("main"), "در این دسته هنوز محصولی ثبت نشده است.");
      return { categoryPath, image, emptyCategory: true };
    });

    const slug = "phase05-caramel-special";
    const name = "لاتهٔ کارامل فصل با اسپرسوی تازه و شیر گرم کافه برونست";
    const productPath = "/product/" + slug;
    await check("B — New Admin product, ingredient and secondary image", async () => {
      await visit(page, productPath, 404);
      await staff.goto(admin + "catalog/product/add/");
      await autocomplete(staff, "category", categoryName.slice(0, 20));
      await staff.locator("#id_name").fill(name);
      await staff.locator("#id_short_description").fill("لاتهٔ فصلی با کارامل");
      await staff.locator("#id_description").fill("اسپرسوی تازه با شیر گرم و کارامل کافه. این متن بلند برای اطمینان از نمایش صحیح توضیح فارسی در نمای تلفن همراه وارد شده است.");
      await staff.locator("#id_price_toman").fill("168500");
      await staff.locator("#id_image").setInputFiles(source);
      await staff.locator("#id_image_alt").fill("فنجان قهوهٔ فصلی");
      await staff.locator("#id_is_published").check();
      await staff.locator("#ingredient_assignments-group .add-row a").click();
      await autocomplete(staff, "ingredient_assignments-0-ingredient", "اسپرسوی دبل");
      await staff.locator("#additional_images-group .add-row a").click();
      await staff.locator("#id_additional_images-0-image").setInputFiles(png);
      await staff.locator("#id_additional_images-0-image_alt").fill("نمای دوم نوشیدنی");
      await setSlug(staff, slug);
      await save(staff);
      await visit(page, categoryPath);
      await page.locator('.product-card[href="' + productPath + '"]').waitFor();
      await visit(page, productPath);
      assert.equal(await page.locator("h1").innerText(), name);
      await page.locator('.ingredient-tiles img').waitFor();
      await page.locator('.product-detail-photo img[alt="نمای دوم نوشیدنی"]').waitFor();
      await checkText(page.locator("main"), "اطلاعات حساسیت‌زاهای این محصول هنوز تأیید نشده است.");
      await shot(page, "proof", "new-product-mobile");
      assert.equal((await readFile(buildIdPath, "utf8")).trim(), buildId);
      return { productPath, previousStatus: 404, currentStatus: 200, sameBuild: true };
    });

    const createdProduct = await apiJSON("products/" + slug + "/");
    const createdEdit = admin + "catalog/product/" + createdProduct.id + "/change/";
    await check("C — Availability and allergen states", async () => {
      await staff.goto(createdEdit);
      await staff.locator("#id_is_available").uncheck();
      await staff.locator("#id_allergens_reviewed").check();
      await save(staff);
      await visit(page, categoryPath);
      assert.equal(await page.locator(".product-card .availability-badge").innerText(), "ناموجود");
      await visit(page, productPath);
      assert.equal(await page.locator(".availability-badge").innerText(), "ناموجود");
      await checkText(page.locator("main"), "پس از بررسی، مادهٔ حساسیت‌زایی برای این محصول اعلام نشده است.");
      await staff.goto(createdEdit);
      await staff.locator("#id_is_available").check();
      await save(staff);
      await visit(page, productPath);
      assert.equal(await page.locator(".availability-badge").count(), 0);
      await staff.goto(edit);
      await staff.locator("#id_allergens_reviewed").check();
      await save(staff);
      await visit(page, routes.product);
      await checkText(page.locator("main"), "حاوی شیر.");
      return { visibleWhenUnavailable: true, restored: true, reviewedEmpty: true, reviewedMilk: true };
    });

    async function runSearch(text) {
      await visit(page, "/menu?q=" + encodeURIComponent(text));
      await page.waitForFunction(() => /پیدا شد|پیدا نشد/.test(document.querySelector(".search-status")?.textContent || ""));
    }

    await check("D — Unpublish and republish, including parent category", async () => {
      await staff.goto(createdEdit);
      await staff.locator("#id_is_published").uncheck();
      await save(staff);
      await visit(page, categoryPath);
      assert.equal(await page.locator(".product-card").count(), 0);
      await runSearch("لاته کارامل فصل");
      assert.equal(await page.locator('.product-card[href="' + productPath + '"]').count(), 0);
      await visit(page, productPath, 404);
      await staff.goto(createdEdit);
      await staff.locator("#id_is_published").check();
      await save(staff);
      await visit(page, productPath);
      const category = await apiJSON("categories/" + categorySlug + "/");
      const categoryEdit = admin + "catalog/category/" + category.id + "/change/";
      await staff.goto(categoryEdit);
      await staff.locator("#id_is_published").uncheck();
      await save(staff);
      await visit(page, categoryPath, 404);
      await visit(page, productPath, 404);
      await runSearch("لاته کارامل فصل");
      assert.equal(await page.locator('.product-card[href="' + productPath + '"]').count(), 0);
      await staff.goto(categoryEdit);
      await staff.locator("#id_is_published").check();
      await save(staff);
      await visit(page, productPath);
      return { hiddenFromList: true, hiddenFromSearch: true, unpublishedStatus: 404, hiddenParentStatus: 404, restoredStatus: 200 };
    });

    await check("F — Image replacement, gallery upload and missing media", async () => {
      await staff.goto(createdEdit);
      await staff.locator("#id_image").setInputFiles(png);
      await staff.locator("#id_image_alt").fill("عکس جایگزین محصول");
      await save(staff);
      await visit(page, productPath);
      const src = await page.locator(".product-media img").getAttribute("src");
      assert.notEqual(src, createdProduct.image);
      assert.match(src, /[.]png$/);
      assert.equal((await fetch(src)).headers.get("content-type"), "image/png");
      const optimizer = new URL("/_next/image", front);
      optimizer.search = new URLSearchParams({ url: src, w: "640", q: "75" }).toString();
      assert.equal((await fetch(optimizer)).status, 400);
      await page.locator(".product-media img").evaluate((image) => image.decode());
      assert.equal(await page.locator(".product-media img").getAttribute("alt"), "عکس جایگزین محصول");

      await staff.goto(admin + "cafe/galleryimage/add/");
      await staff.locator("#id_title").fill("گالری آزمون برونست");
      await staff.locator("#id_image").setInputFiles(jpeg);
      await staff.locator("#id_image_alt").fill("عکس تازهٔ گالری");
      await staff.locator("#id_is_published").check();
      await save(staff);
      await visit(page, "/gallery");
      const galleryImage = page.locator('img[alt="عکس تازهٔ گالری"]');
      await galleryImage.scrollIntoViewIfNeeded();
      await galleryImage.evaluate((image) => image.decode());
      assert.equal((await fetch(media + "missing.webp")).status, 404);
      await page.route(src, (route) => route.fulfill({ status: 404 }));
      try {
        await visit(page, productPath);
        await page.locator(".product-media .catalog-image-placeholder").waitFor();
        await shot(page, "proof", "missing-image");
      } finally {
        await page.unroute(src);
      }
      return { before: createdProduct.image, after: src, gallery: true, placeholder: true, loopbackOptimizerBlocked: true };
    });

    await check("G — Café schedule, contact and optional branding", async () => {
      await staff.goto(admin + "cafe/cafeinformation/1/change/");
      await staff.locator("#id_address").fill("رشت، نشانی آزمایشی برونست");
      await staff.locator("#id_phone_number").fill("01312345678");
      await staff.locator("#id_opening_hours-0-closes_at").fill("21:30");
      await staff.locator("#id_home_hero_image").setInputFiles(jpeg);
      await staff.locator("#id_home_hero_image_alt").fill("عکس آغاز آزمایشی");
      await staff.locator("#id_logo").setInputFiles(png);
      await save(staff);
      await visit(page, "/contact");
      await checkText(page.locator("main"), "رشت، نشانی آزمایشی برونست");
      await checkText(page.locator("main"), "۲۱:۳۰");
      assert.equal(await page.locator('a[href="tel:01312345678"]').count(), 1);
      await visit(page, "/");
      await page.locator('.hero img[alt="عکس آغاز آزمایشی"]').evaluate((image) => image.decode());
      await page.locator(".site-header .brand-logo").evaluate((image) => image.decode());
      return { closesAt: "۲۱:۳۰", phone: true, hero: true, logo: true };
    });

    await check("I — Pagination beyond 24 products and search results", async () => {
      manage("shell", "-c", [
        "from apps.catalog.models import Product",
        "source = Product.objects.get(slug='" + slug + "')",
        "Product.objects.bulk_create([Product(category=source.category, slug=f'phase05-page-{i:02}', name=f'آزمون صفحه‌بندی {i:02}', short_description='آزمون صفحه‌بندی', description='آزمون صفحه‌بندی', price_toman=10000+i, image=source.image.name, image_alt=source.image_alt, is_published=True, display_order=i+10) for i in range(26)])",
      ].join("\n"));
      const backend = await apiJSON("products/?category=" + categorySlug);
      assert.equal(backend.results.length, 24);
      assert.equal(backend.count, 27);
      assert.ok(backend.next);
      await visit(page, categoryPath);
      assert.equal(await page.locator(".product-card").count(), 27);
      await page.locator('.product-card[href="/product/phase05-page-25"]').waitFor();
      await runSearch("آزمون صفحه‌بندی");
      await page.locator('.product-card[href="/product/phase05-page-25"]').waitFor();
      assert.equal(await page.locator(".product-card").count(), 26);
      await page.locator('.product-card[href="/product/phase05-page-25"]').click();
      await page.waitForURL("**/product/phase05-page-25");
      await page.goBack();
      await page.waitForURL("**/menu?q=*");
      await page.locator('.product-card[href="/product/phase05-page-25"]').waitFor();
      manage("shell", "-c", [
        "from apps.catalog.models import Category",
        "from apps.cafe.models import GalleryImage",
        "category = Category.objects.get(slug='coffee')",
        "photo = GalleryImage.objects.first()",
        "Category.objects.bulk_create([Category(slug=f'phase05-category-{i:02}', name=f'دستهٔ آزمایشی {i:02}', description=category.description, image=category.image.name, image_alt=category.image_alt, is_published=True, display_order=i+10) for i in range(25)])",
        "GalleryImage.objects.bulk_create([GalleryImage(title=f'گالری صفحه‌بندی {i:02}', image=photo.image.name, image_alt=photo.image_alt, is_published=True, display_order=i+10) for i in range(25)])",
      ].join("\n"));
      await visit(page, "/menu");
      assert.equal(await page.locator(".category-card").count(), 30);
      await page.locator('.category-card[href="/menu/phase05-category-24"]').waitFor();
      await visit(page, "/gallery");
      assert.equal(await page.locator(".gallery-grid figure").count(), 32);
      await visit(page, "/menu/phase05-category-24");
      manage("shell", "-c", [
        "from apps.catalog.models import Category",
        "from apps.cafe.models import GalleryImage",
        "Category.objects.filter(slug__startswith='phase05-category-').update(is_published=False)",
        "GalleryImage.objects.filter(title__startswith='گالری صفحه‌بندی').update(is_published=False)",
      ].join("\n"));
      return { firstApiPage: 24, categoryProducts: 27, searchResults: 26, menuCategories: 30, galleryPhotos: 32, backRestoresSearch: true };
    });

    await check("Responsive layout and QR navigation", async () => {
      const checks = [];
      for (const width of [360, 375, 390, 414, 430]) {
        await page.setViewportSize({ width, height: 844 });
        for (const route of [...Object.values(routes), categoryPath, productPath]) {
          await visit(page, route);
          const layout = await page.evaluate(() => ({
            viewport: innerWidth, document: document.documentElement.scrollWidth,
            lang: document.documentElement.lang, dir: document.documentElement.dir,
          }));
          assert.deepEqual(layout, { viewport: width, document: width, lang: "fa", dir: "rtl" }, route);
          checks.push({ width, route });
        }
        await visit(page, "/");
        const menu = page.locator('.hero a[href="/menu"]');
        assert.equal(await menu.evaluate((el) => el.getBoundingClientRect().bottom < innerHeight), true);
        await menu.tap();
        await page.waitForURL("**/menu");
        await page.locator('.category-card[href="/menu/coffee"]').tap();
        await page.waitForURL("**/menu/coffee");
        await page.locator('.product-card[href="/product/iced-caramel-latte"]').tap();
        await page.waitForURL("**/product/iced-caramel-latte");
      }
      await page.setViewportSize({ width: 390, height: 844 });
      return { widths: [360, 375, 390, 414, 430], visits: checks.length, menuBeforeAnimation: true };
    });

    await check("Four-stage scroll motion and reduced motion", async () => {
      await visit(page, "/");
      await page.locator(".hero-scroll").tap();
      await page.waitForFunction(() => document.querySelector(".coffee-motion")?.dataset.animated === "true");
      const range = await page.locator(".coffee-motion").evaluate((el) => [
        el.getBoundingClientRect().top + scrollY, el.clientHeight - innerHeight,
      ]);
      const stages = [];
      for (const [fraction, expected] of [[0.15, "beans"], [0.4, "ground"], [0.65, "brew"], [0.94, "serve"], [0.4, "ground"]]) {
        await page.evaluate((y) => scrollTo(0, y), range[0] + range[1] * fraction);
        await page.waitForFunction((stage) => Number(getComputedStyle(document.querySelector('[data-coffee-frame="' + stage + '"]')).opacity) > 0.9, expected);
        stages.push(expected);
        if (stages.length === 4) await shot(page, "proof", "coffee-journey");
      }
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.waitForFunction(() => !document.querySelector(".coffee-motion")?.dataset.animated);
      assert.equal(await page.locator('[data-coffee-frame]').count(), 4);
      assert.equal(await page.locator(".coffee-sticky").evaluate((el) => getComputedStyle(el).position), "static");
      await page.emulateMedia({ reducedMotion: "no-preference" });
      return { stages, reducedMotion: true };
    });

    await check("H — Backend failure, timeout and retry recovery", async () => {
      await stopDjango(django);
      django = undefined;
      await assert.rejects(() => fetch(api + "categories/", { signal: AbortSignal.timeout(2000) }));
      const failure = await page.goto(front + "/menu");
      assert.equal(failure.status(), 500);
      await page.getByRole("button", { name: "تلاش دوباره" }).waitFor();
      assert.doesNotMatch(await page.locator("main").innerText(), /Catalog unavailable|127\.0\.0\.1/);
      await shot(page, "proof", "backend-outage");
      const details = await page.goto(front + productPath);
      assert.equal(details.status(), 500);
      const stub = createServer((request, response) => {
        if (request.url === "/api/v1/cafe/") response.writeHead(404).end();
        // Keep the categories request open to exercise the server-side deadline.
      });
      await new Promise((resolve, reject) => {
        stub.once("error", reject);
        stub.listen(backendPort, "127.0.0.1", resolve);
      });
      let elapsed;
      try {
        const start = Date.now();
        const response = await page.goto(front + "/menu");
        elapsed = Date.now() - start;
        assert.equal(response.status(), 500);
        assert.ok(elapsed >= 4750 && elapsed < 15000, "Timeout took " + elapsed + " ms");
        await page.getByRole("button", { name: "تلاش دوباره" }).waitFor();
      } finally {
        stub.closeAllConnections();
        await new Promise((resolve) => stub.close(resolve));
      }
      django = startDjango();
      await ready(api + "categories/", django);
      await page.getByRole("button", { name: "تلاش دوباره" }).click();
      await page.locator(".category-card").first().waitFor();
      return { menuStatus: 500, detailStatus: 500, timedOutAfterMs: elapsed, recovered: true };
    });

    await check("Empty catalog, gallery and café states", async () => {
      manage("shell", "-c", [
        "from apps.catalog.models import Category",
        "from apps.cafe.models import CafeInformation, GalleryImage",
        "Category.objects.update(is_published=False)",
        "CafeInformation.objects.update(is_published=False)",
        "GalleryImage.objects.update(is_published=False)",
      ].join("\n"));
      await visit(page, "/menu");
      await checkText(page.locator("main"), "هنوز دسته‌ای در منو منتشر نشده است.");
      await visit(page, "/gallery");
      await checkText(page.locator("main"), "هنوز تصویری در گالری منتشر نشده است.");
      await visit(page, "/contact");
      await checkText(page.locator("main"), "هنوز اطلاعات تماس کافه منتشر نشده است.");
      await visit(page, "/story");
      await checkText(page.locator("main"), "هنوز اطلاعات کافه منتشر نشده است.");
      await visit(page, "/");
      await page.locator(".hero-scroll").waitFor();
      return { menu: true, gallery: true, storyAndContact: true, homeStillLoads: true };
    });
  } finally {
    if (browser) await browser.close();
    stop(next);
    try {
      await stopDjango(django);
    } finally {
      if (created) {
        pgCommand("dropdb", "--no-password", "--force", database);
        evidence.isolatedDatabaseDropped = true;
      }
      await writeFile(path.join(output, "integration-results.json"), JSON.stringify(evidence, null, 2));
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
