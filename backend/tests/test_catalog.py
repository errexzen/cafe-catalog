from io import BytesIO, StringIO
from pathlib import Path
from tempfile import TemporaryDirectory

from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import CommandError, call_command
from django.db import IntegrityError, connection, transaction
from django.db.migrations.recorder import MigrationRecorder
from django.db.models.deletion import ProtectedError
from django.test import SimpleTestCase, TestCase, override_settings
from django.urls import reverse
from PIL import Image

from apps.cafe.models import CafeInformation, GalleryImage, OpeningHours
from apps.catalog.models import Allergen, Category, Ingredient, Product, ProductIngredient
from apps.media import MAX_UPLOAD_BYTES, validate_image


def image_upload(name="test.png", format="PNG"):
    image = BytesIO()
    Image.new("RGB", (16, 16), "brown").save(image, format=format)
    return SimpleUploadedFile(name, image.getvalue())


class PostgreSQLTests(TestCase):
    def test_database_and_application_migrations(self):
        self.assertEqual(connection.vendor, "postgresql")
        with connection.cursor() as cursor:
            cursor.execute("SELECT current_setting('server_version_num')::integer")
            self.assertGreaterEqual(cursor.fetchone()[0], 140000)
        applied = MigrationRecorder(connection).applied_migrations()
        self.assertIn(("catalog", "0001_initial"), applied)
        self.assertIn(("catalog", "0002_cafe_managers"), applied)
        self.assertIn(("cafe", "0001_initial"), applied)


class ImageValidationTests(SimpleTestCase):
    def test_accepts_content_in_supported_formats_and_rewinds(self):
        for suffix, format in (("png", "PNG"), ("jpg", "JPEG"), ("webp", "WEBP")):
            with self.subTest(format=format):
                upload = image_upload(f"test.{suffix}", format)
                validate_image(upload)
                self.assertEqual(upload.tell(), 0)

    def test_rejects_unsupported_mismatched_and_invalid_content(self):
        for upload in (
            image_upload("test.gif", "GIF"),
            image_upload("mismatch.jpg"),
            SimpleUploadedFile("invalid.webp", b"invalid image content"),
            SimpleUploadedFile("truncated.png", image_upload().read()[:30]),
        ):
            with self.subTest(filename=upload.name), self.assertRaises(ValidationError):
                validate_image(upload)

    def test_rejects_oversize_content(self):
        upload = SimpleUploadedFile("oversize.png", b"x" * (MAX_UPLOAD_BYTES + 1))
        with self.assertRaises(ValidationError):
            validate_image(upload)

    def test_rejects_animated_png(self):
        data = BytesIO()
        images = [Image.new("RGB", (16, 16), color) for color in ("brown", "black")]
        images[0].save(data, format="PNG", save_all=True, append_images=images[1:], duration=100)
        with self.assertRaises(ValidationError):
            validate_image(SimpleUploadedFile("animated.png", data.getvalue()))


@override_settings(ALLOW_DEMO_CONTENT=True)
class CatalogTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.category = Category.objects.create(
            name="قهوه", slug="coffee", description="قهوه‌های کافه",
            image="categories/current.webp", image_alt="فنجان قهوه", is_published=True,
        )
        cls.hidden = Category.objects.create(
            name="پیش‌نویس", slug="hidden", image="categories/draft.webp", image_alt="قهوه",
        )
        cls.product = cls.make_product("iced-caramel-latte", is_featured=True, is_available=False)
        cls.make_product("first", display_order=0, price_toman=95000)
        cls.make_product("private", is_published=False)
        cls.make_product("private-parent", category=cls.hidden)
        cls.caramel = Ingredient.objects.create(name="سس کارامل", slug="caramel-sauce")
        cls.milk = Ingredient.objects.create(name="شیر", slug="milk")
        ProductIngredient.objects.create(product=cls.product, ingredient=cls.caramel, display_order=1)
        ProductIngredient.objects.create(product=cls.product, ingredient=cls.milk, display_order=0)
        cls.allergen = Allergen.objects.create(slug="milk", name="شیر")
        cls.product.allergens.add(cls.allergen)
        cls.detail_url = reverse("api-v1:product-detail", args=[cls.product.slug])
        cls.list_url = reverse("api-v1:product-list")

    @classmethod
    def make_product(cls, slug, **overrides):
        fields = {
            "category": cls.category, "name": "آیس لاته", "short_description": "لاتهٔ سرد",
            "description": "اسپرسو، شیر و یخ", "price_toman": 185000,
            "image": "products/main/picture.webp", "image_alt": "لیوان قهوه",
            "is_published": True, "display_order": 5,
        }
        return Product.objects.create(slug=slug, **(fields | overrides))

    def test_category_create_and_public_detail(self):
        response = self.client.get(reverse("api-v1:category-detail", args=["coffee"]))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["name"], "قهوه")
        self.assertEqual(response.json()["image"], "http://testserver/media/categories/current.webp")
        self.assertNotIn("is_sample", response.json())
        self.assertEqual(self.client.get(reverse("api-v1:category-detail", args=["hidden"])).status_code, 404)
        self.assertEqual(self.client.get(reverse("api-v1:category-list")).json()["count"], 1)

    def test_price_has_database_and_model_guards(self):
        self.product.price_toman = -1
        with self.assertRaisesMessage(ValidationError, "price_toman"):
            self.product.clean_fields(exclude=["image"])
        with self.assertRaises(IntegrityError), transaction.atomic():
            Product.objects.filter(pk=self.product.pk).update(price_toman=-1)

    def test_database_guards_unique_slugs_and_ingredient_assignments(self):
        with self.assertRaises(IntegrityError), transaction.atomic():
            Category.objects.create(slug=self.category.slug)
        with self.assertRaises(IntegrityError), transaction.atomic():
            self.make_product(self.product.slug)
        with self.assertRaises(IntegrityError), transaction.atomic():
            ProductIngredient.objects.create(product=self.product, ingredient=self.milk)
        with self.assertRaises(ProtectedError):
            self.category.delete()
        with self.assertRaises(ProtectedError):
            self.milk.delete()
        with self.assertRaises(ProtectedError):
            self.allergen.delete()

    def test_public_filters_ordering_and_availability(self):
        with self.assertNumQueries(2):
            data = self.client.get(self.list_url).json()["results"]
        self.assertEqual([product["slug"] for product in data], ["first", "iced-caramel-latte"])
        self.assertEqual(self.client.get(self.list_url, {"category": "hidden"}).json()["count"], 0)
        filters = {"category": "coffee", "available": "false", "featured": "true", "search": "کارامل"}
        response = self.client.get(self.list_url, filters)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["count"], 1)
        self.assertIs(response.json()["results"][0]["is_available"], False)
        self.assertEqual(self.client.get(self.list_url, {"available": "yes"}).status_code, 400)

    def test_detail_and_allergen_review_states(self):
        with self.assertNumQueries(4):
            detail = self.client.get(self.detail_url).json()
        self.assertEqual(detail["price_toman"], 185000)
        self.assertIs(type(detail["price_toman"]), int)
        self.assertFalse(detail["is_available"])
        self.assertFalse(detail["allergens_reviewed"])
        self.assertEqual([entry["slug"] for entry in detail["allergens"]], ["milk"])
        self.assertEqual([entry["ingredient"]["slug"] for entry in detail["ingredients"]], ["milk", "caramel-sauce"])
        self.product.allergens_reviewed = True
        self.product.save(update_fields=["allergens_reviewed"])
        self.assertTrue(self.client.get(self.detail_url).json()["allergens_reviewed"])
        self.product.allergens.clear()
        reviewed = self.client.get(self.detail_url).json()
        self.assertEqual((reviewed["allergens_reviewed"], reviewed["allergens"]), (True, []))
        self.product.allergens_reviewed = False
        self.product.save(update_fields=["allergens_reviewed"])
        unknown = self.client.get(self.detail_url).json()
        self.assertEqual((unknown["allergens_reviewed"], unknown["allergens"]), (False, []))

    def test_unpublished_unknown_and_drafts_do_not_leak(self):
        draft = Ingredient.objects.create(name="آزمایشی", slug="draft-only")
        product = Product.objects.get(slug="private-parent")
        product.ingredients.add(draft)
        for slug in ("private", "private-parent", "missing"):
            self.assertEqual(self.client.get(reverse("api-v1:product-detail", args=[slug])).status_code, 404)
        self.assertEqual(self.client.get(reverse("api-v1:category-detail", args=["missing"])).status_code, 404)
        results = self.client.get(reverse("api-v1:ingredient-list")).json()["results"]
        self.assertEqual([entry["slug"] for entry in results], ["caramel-sauce", "milk"])

    def test_all_public_routes_reject_writes(self):
        urls = [
            self.list_url, self.detail_url, reverse("api-v1:category-list"),
            reverse("api-v1:category-detail", args=["coffee"]), reverse("api-v1:ingredient-list"),
            reverse("api-v1:gallery-list"), reverse("api-v1:cafe-detail"),
        ]
        for method in (self.client.post, self.client.patch, self.client.put, self.client.delete):
            for url in urls:
                with self.subTest(method=method.__name__, url=url):
                    self.assertEqual(method(url).status_code, 405)

    @override_settings(ALLOW_DEMO_CONTENT=False)
    def test_sample_product_and_sample_parent_hidden_outside_demo_mode(self):
        Product.objects.filter(slug="first").update(is_sample=True)
        self.assertEqual(self.client.get(self.list_url).json()["count"], 1)
        Category.objects.filter(pk=self.category.pk).update(is_sample=True)
        self.assertEqual(self.client.get(self.list_url).json()["count"], 0)
        self.assertEqual(self.client.get(self.detail_url).status_code, 404)
        self.assertEqual(self.client.get(reverse("api-v1:ingredient-list")).json()["count"], 0)


@override_settings(ALLOW_DEMO_CONTENT=True)
class DemonstrationTests(TestCase):
    def test_seed_slice_then_full_preserves_edits_and_is_idempotent(self):
        with TemporaryDirectory() as media, self.settings(MEDIA_ROOT=media):
            call_command("seed_demo", scope="slice", stdout=StringIO())
            product = Product.objects.get(slug="iced-caramel-latte")
            self.assertEqual((Category.objects.count(), Product.objects.count()), (1, 1))
            self.assertEqual(product.price_toman, 185000)
            self.assertFalse(product.allergens_reviewed)
            self.assertTrue(product.is_sample)
            self.assertTrue(Path(product.image.path).is_file())
            product.price_toman = 190000
            product.save(update_fields=["price_toman"])
            call_command("seed_demo", scope="full", stdout=StringIO())
            self.assertEqual((Category.objects.count(), Product.objects.count()), (4, 9))
            gallery = GalleryImage.objects.first()
            gallery.title = "ویرایش مدیر"
            gallery.save(update_fields=["title"])
            original_files = sorted(Path(media).rglob("*.webp"))
            call_command("seed_demo", scope="full", stdout=StringIO())
            self.assertEqual(sorted(Path(media).rglob("*.webp")), original_files)
            product.refresh_from_db()
            self.assertEqual(product.price_toman, 190000)
            gallery.refresh_from_db()
            self.assertEqual(gallery.title, "ویرایش مدیر")
            self.assertEqual((GalleryImage.objects.count(), CafeInformation.objects.count(), OpeningHours.objects.count()), (6, 1, 7))

    @override_settings(ALLOW_DEMO_CONTENT=False)
    def test_seed_is_disabled_in_production_mode(self):
        with self.assertRaises(CommandError):
            call_command("seed_demo", stdout=StringIO())
