from datetime import time

from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.test import TestCase
from django.urls import reverse

from apps.cafe.models import CafeInformation, GalleryImage, OpeningHours


class CafeTests(TestCase):
    def setUp(self):
        self.cafe = CafeInformation.objects.create(
            name="کافه برونست", introduction="معرفی", story="داستان", address="رشت", is_published=True,
        )
        self.url = reverse("api-v1:cafe-detail")

    def test_cafe_hours_and_publication(self):
        OpeningHours.objects.create(cafe=self.cafe, day_of_week=6, is_closed=True)
        OpeningHours.objects.create(cafe=self.cafe, day_of_week=0, opens_at=time(8), closes_at=time(23))
        with self.assertNumQueries(2):
            response = self.client.get(self.url)
        hours = response.json()["opening_hours"]
        self.assertEqual([h["day_of_week"] for h in hours], [0, 6])
        self.assertEqual(hours[0]["opens_at"], "08:00")
        self.assertIsNone(hours[1]["opens_at"])
        self.cafe.is_published = False
        self.cafe.save()
        self.assertEqual(self.client.get(self.url).status_code, 404)

    def test_invalid_hours_and_single_cafe(self):
        hours = OpeningHours(cafe=self.cafe, day_of_week=0, opens_at=time(22), closes_at=time(1))
        with self.assertRaises(ValidationError):
            hours.full_clean()
        with self.assertRaises(IntegrityError), transaction.atomic():
            hours.save()
        with self.assertRaises(IntegrityError), transaction.atomic():
            CafeInformation.objects.create(id=2, name="کافه دوم")

    def test_gallery_filters_publication_and_orders(self):
        for order, title, published in [(1, "دوم", True), (2, "پیش‌نویس", False), (0, "اول", True)]:
            GalleryImage.objects.create(
                title=title, image="gallery/photo.webp", image_alt="تصویر کافه",
                display_order=order, is_published=published,
            )
        response = self.client.get(reverse("api-v1:gallery-list"))
        self.assertEqual([entry["title"] for entry in response.json()["results"]], ["اول", "دوم"])
