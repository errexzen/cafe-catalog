from secrets import token_urlsafe
from tempfile import TemporaryDirectory

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.test import TestCase
from django.urls import reverse

from apps.catalog.models import Category, Product

from .test_catalog import image_upload


class AdminTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.password = token_urlsafe(32)
        cls.manager = get_user_model().objects.create_user(
            username="cafe-manager-test", password=cls.password, is_staff=True
        )
        cls.manager.groups.add(Group.objects.get(name="Café managers"))
        cls.category = Category.objects.create(
            name="قهوه", slug="coffee", description="توضیح", image="categories/test.webp",
            image_alt="فنجان قهوه", is_published=True,
        )
        cls.product = Product.objects.create(
            name="آیس لاته", slug="iced-caramel-latte", category=cls.category,
            short_description="توضیح کوتاه", description="توضیح کامل", price_toman=185000,
            image="products/main/test.webp", image_alt="لیوان قهوه", is_published=True,
        )
        cls.edit_url = reverse("admin:catalog_product_change", args=[cls.product.pk])
        cls.api_url = reverse("api-v1:product-detail", args=[cls.product.slug])

    def login_manager(self):
        response = self.client.post(reverse("admin:login"), {
            "username": self.manager.username, "password": self.password, "next": reverse("admin:index"),
        })
        self.assertRedirects(response, reverse("admin:index"))

    def test_admin_authentication_and_cafe_manager_boundary(self):
        anonymous = self.client.get(self.edit_url)
        self.assertEqual(anonymous.status_code, 302)
        self.assertIn(reverse("admin:login"), anonymous.url)
        regular = get_user_model().objects.create_user(username="regular-customer", password=self.password)
        self.client.force_login(regular)
        self.assertEqual(self.client.get(reverse("admin:index")).status_code, 302)
        self.login_manager()
        self.assertTrue(self.manager.has_perm("catalog.change_product"))
        self.assertTrue(self.manager.has_perm("cafe.change_galleryimage"))
        self.assertFalse(self.manager.is_superuser)
        self.assertFalse(self.manager.has_perm("auth.change_user"))
        self.assertFalse(self.manager.has_perm("auth.change_group"))
        self.assertFalse(self.manager.has_perm("cafe.delete_cafeinformation"))
        for model in ("user", "group"):
            self.assertEqual(self.client.get(reverse(f"admin:auth_{model}_changelist")).status_code, 403)

    def test_admin_price_availability_and_publication_reach_api_and_website(self):
        self.login_manager()
        public_url = reverse("website:product", args=[self.product.slug])
        self.assertContains(self.client.get(public_url), "۱۸۵٬۰۰۰ تومان")
        form = {
            "category": self.category.pk, "name": self.product.name,
            "short_description": self.product.short_description, "description": self.product.description,
            "price_toman": 195000, "image_alt": self.product.image_alt, "display_order": 0,
            "is_available": "on", "is_published": "on", "slug": "requested-slug-change", "_save": "Save",
        }
        change = self.client.get(self.edit_url)
        self.assertEqual(change.status_code, 200)
        for inline in change.context["inline_admin_formsets"]:
            for field in inline.formset.management_form:
                form[field.html_name] = field.value()
        self.assertEqual(self.client.post(self.edit_url, form).status_code, 302)
        payload = self.client.get(self.api_url).json()
        self.assertEqual(payload["slug"], self.product.slug)
        self.assertEqual(payload["price_toman"], 195000)
        self.assertContains(self.client.get(public_url), "۱۹۵٬۰۰۰ تومان")
        del form["is_available"]
        self.assertEqual(self.client.post(self.edit_url, form).status_code, 302)
        response = self.client.get(self.api_url)
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.json()["is_available"])
        self.assertContains(self.client.get(public_url), "ناموجود")
        del form["is_published"]
        self.assertEqual(self.client.post(self.edit_url, form).status_code, 302)
        self.assertEqual(self.client.get(self.api_url).status_code, 404)
        self.assertEqual(self.client.get(public_url).status_code, 404)

    def test_manager_creates_category_and_product_with_uploads(self):
        self.login_manager()
        with TemporaryDirectory() as media, self.settings(MEDIA_ROOT=media):
            category_data = {
                "name": "دسرها", "slug": "desserts", "description": "کیک و دسر", "icon": "desserts",
                "image": image_upload(), "image_alt": "کیک شکلاتی", "display_order": 1,
                "is_published": "on", "_save": "Save",
            }
            response = self.client.post(reverse("admin:catalog_category_add"), category_data)
            self.assertEqual(response.status_code, 302)
            category = Category.objects.get(slug="desserts")
            add_url = reverse("admin:catalog_product_add")
            form = {
                "category": category.pk, "name": "کیک", "slug": "cake",
                "short_description": "دسر", "description": "کیک تازه", "price_toman": 210000,
                "image": image_upload(), "image_alt": "برش کیک", "display_order": 0, "is_published": "on",
            }
            change = self.client.get(add_url)
            for inline in change.context["inline_admin_formsets"]:
                for field in inline.formset.management_form:
                    form[field.html_name] = field.value()
            self.assertEqual(self.client.post(add_url, form).status_code, 302)
            product = Product.objects.get(slug="cake")
            self.assertNotEqual(category.image.name, product.image.name)
            self.assertEqual(self.client.get(reverse("api-v1:product-detail", args=["cake"])).status_code, 200)
            public_url = reverse("website:product", args=["cake"])
            self.assertContains(self.client.get(reverse("website:category", args=[category.slug])), public_url)
            self.assertContains(self.client.get(public_url), product.image.url)
            original_url = product.image.url
            form["image"] = image_upload("replacement.webp", "WEBP")
            form["image_alt"] = "تصویر تازهٔ کیک"
            edit_url = reverse("admin:catalog_product_change", args=[product.pk])
            self.assertEqual(self.client.post(edit_url, form).status_code, 302)
            product.refresh_from_db()
            self.assertNotEqual(original_url, product.image.url)
            page = self.client.get(public_url)
            self.assertContains(page, product.image.url)
            self.assertContains(page, "تصویر تازهٔ کیک")
            self.assertNotContains(page, original_url)
