from datetime import time
from tempfile import TemporaryDirectory
from unittest.mock import patch

from django.db import DatabaseError
from django.test import TestCase, override_settings
from django.urls import reverse

from apps.cafe.models import CafeInformation, GalleryImage, OpeningHours
from apps.catalog.models import Category, Ingredient, Product, ProductIngredient

from .test_catalog import image_upload


@override_settings(ALLOW_DEMO_CONTENT=True)
class WebsiteTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.category = Category.objects.create(
            name="قهوه", slug="coffee", description="دستهٔ آزمایشی",
            image="categories/main.webp", image_alt="فنجان قهوه", is_published=True,
        )
        cls.hidden = Category.objects.create(
            name="راز", slug="hidden", description="پیش‌نویس",
            image="categories/draft.webp", image_alt="پیش‌نویس",
        )
        cls.product = cls.make_product("latte", is_available=False, is_featured=True)
        cls.make_product("hidden-product", is_published=False)
        cls.make_product("under-hidden", category=cls.hidden)
        ingredient = Ingredient.objects.create(name="سس کارامل", slug="caramel-sauce")
        ProductIngredient.objects.create(product=cls.product, ingredient=ingredient)
        cafe = CafeInformation.objects.create(
            name="کافه برونست", introduction="معرفی", story="داستان", address="رشت",
            phone_number="۰۱۳۳۳۳۳۳۳۳۳", is_published=True,
        )
        OpeningHours.objects.create(cafe=cafe, day_of_week=0, opens_at=time(8), closes_at=time(21, 30))
        GalleryImage.objects.create(
            title="تصویر گالری", image="gallery/photo.webp", image_alt="نمای کافه", is_published=True,
        )

    @classmethod
    def make_product(cls, slug, **overrides):
        fields = {
            "category": cls.category, "name": "لاتهٔ برونست", "short_description": "لاتهٔ سرد",
            "description": "اسپرسو، شیر و یخ", "price_toman": 185000,
            "image": "products/main/photo.webp", "image_alt": "لیوان قهوه", "is_published": True,
        }
        return Product.objects.create(slug=slug, **(fields | overrides))

    def test_public_templates_serve_persian_rtl_and_database_content(self):
        for route, fields in [
            ("/", ["از دانه تا فنجان", "قهوه"]),
            ("/menu/", ["دستهٔ آزمایشی", "فنجان قهوه"]),
            ("/menu/coffee/", ["لاتهٔ برونست", "ناموجود"]),
            ("/product/latte/", ["۱۸۵٬۰۰۰ تومان", "سس کارامل", "ingredient-caramel.webp", "هنوز تأیید نشده است"]),
            ("/gallery/", ["تصویر گالری"]),
            ("/story/", ["داستان"]),
            ("/contact/", ["۲۱:۳۰", "tel:01333333333"]),
        ]:
            with self.subTest(route=route):
                response = self.client.get(route)
                self.assertContains(response, '<html lang="fa" dir="rtl">')
                for value in fields:
                    self.assertContains(response, value)
                self.assertNotContains(response, "/_next/")

    def test_publication_and_legacy_slashes(self):
        for route in ["/menu/hidden/", "/product/hidden-product/", "/product/under-hidden/", "/missing/"]:
            with self.subTest(route=route):
                self.assertContains(self.client.get(route), "صفحه پیدا نشد", status_code=404)
        for route in ["/menu", "/menu/coffee", "/product/latte", "/story", "/gallery", "/contact"]:
            with self.subTest(route=route):
                self.assertRedirects(self.client.get(route), route + "/", status_code=301)

    def test_staff_uploads_supply_logo_and_home_hero(self):
        with TemporaryDirectory() as media, self.settings(MEDIA_ROOT=media):
            cafe = CafeInformation.objects.get()
            cafe.logo = image_upload("logo.png")
            cafe.home_hero_image = image_upload("hero.webp", "WEBP")
            cafe.home_hero_image_alt = "تصویر ورودی کافه"
            cafe.save()
            response = self.client.get("/")
            self.assertContains(response, f'src="{cafe.logo.url}"')
            self.assertContains(response, f'src="{cafe.home_hero_image.url}"')
            self.assertContains(response, 'alt="تصویر ورودی کافه"')
            self.assertContains(response, 'hero--custom')
            self.assertNotContains(response, 'hero-vapor')
            self.assertTrue(cafe.logo.storage.exists(cafe.logo.name))
            self.assertTrue(cafe.home_hero_image.storage.exists(cafe.home_hero_image.name))

    def test_search_is_rendered_and_normalizes_persian_query(self):
        for parameters in [{"q": "كارامل"}, {"q": "كارامل", "fragment": "search"}]:
            response = self.client.get(reverse("website:menu"), parameters)
            self.assertContains(response, "/product/latte/")
            self.assertNotContains(response, "/product/hidden-product/")
            self.assertNotContains(response, "/product/under-hidden/")
        self.assertContains(self.client.get("/menu/", {"q": "عبارت ناموجود"}), "محصولی پیدا نشد.")

    def test_search_returns_matches_beyond_the_old_api_page_size(self):
        for index in range(26):
            self.make_product(f"search-{index}", name=f"آزمون صفحه‌بندی {index}")
        response = self.client.get("/menu/", {"q": "آزمون صفحه‌بندی"})
        self.assertContains(response, "/product/search-25/")
        self.assertContains(response, "۲۶ محصول پیدا شد")

    @override_settings(ALLOW_DEMO_CONTENT=False)
    def test_sample_categories_cannot_expose_products(self):
        self.category.is_sample = True
        self.category.save(update_fields=["is_sample"])
        self.assertContains(self.client.get("/product/latte/"), "صفحه پیدا نشد", status_code=404)
        self.assertContains(self.client.get("/menu/"), "هنوز دسته‌ای در منو منتشر نشده است.")

    def test_database_failure_has_localized_retry(self):
        with patch("apps.website.public_categories", side_effect=DatabaseError("private diagnostic")):
            with self.assertLogs("apps.website", "ERROR"):
                response = self.client.get("/menu/")
        self.assertContains(response, "تلاش دوباره", status_code=503)
        self.assertNotContains(response, "private diagnostic", status_code=503)
