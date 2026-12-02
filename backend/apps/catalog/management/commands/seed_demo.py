import json
from datetime import time
from pathlib import Path

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand, CommandError
from django.db import connection, transaction

from apps.cafe.models import CafeInformation, GalleryImage, OpeningHours
from apps.catalog.models import Allergen, Category, Ingredient, Product, ProductImage, ProductIngredient


class Command(BaseCommand):
    help = "Create missing BrewNest demonstration records without updating existing content."

    def add_arguments(self, parser):
        parser.add_argument("--scope", choices=("slice", "full"), default="slice")

    def handle(self, *args, **options):
        if not settings.ALLOW_DEMO_CONTENT:
            raise CommandError("Demonstration import requires DJANGO_ALLOW_DEMO_CONTENT in development.")

        path = Path(__file__).resolve().parents[1] / "data" / "demo_catalog.json"
        data = json.loads(path.read_text(encoding="utf-8"))
        self.created = {}
        self.saved_images = []
        images = settings.BASE_DIR.parent / "public" / "images"
        if not images.is_dir():
            raise CommandError("The repository public/images directory is required.")
        try:
            with transaction.atomic():
                # Serialize concurrent seed invocations without locking everyday Admin edits.
                with connection.cursor() as cursor:
                    cursor.execute("SELECT pg_advisory_xact_lock(%s)", [424_052_004])
                self.seed_catalog(data, images, options["scope"])
        except Exception:
            for image in self.saved_images:
                image.storage.delete(image.name)
            raise

        summary = ", ".join(f"{label}={count}" for label, count in sorted(self.created.items()))
        self.stdout.write(self.style.SUCCESS(f"Unverified demonstration data. Created: {summary or '0'}."))

    def insert_with_image(self, instance, images, photo, field="image"):
        source = images / Path(photo["filename"]).name
        upload = ContentFile(source.read_bytes(), name=source.name)
        setattr(instance, field, upload)
        instance.full_clean()
        image = getattr(instance, field)
        image.save(upload.name, upload, save=False)
        self.saved_images.append(image)
        instance.save(force_insert=True)
        label = instance._meta.model_name
        self.created[label] = self.created.get(label, 0) + 1
        return instance

    def seed_catalog(self, data, images, scope):
        categories = data["categories"] if scope == "full" else data["categories"][:1]
        products = data["products"] if scope == "full" else data["products"][:1]
        categories_by_slug = {}
        for order, entry in enumerate(categories):
            category = Category.objects.filter(slug=entry["slug"]).first()
            if category is None:
                category = self.insert_with_image(
                    Category(
                        slug=entry["slug"], name=entry["name"], description=entry["description"],
                        image_alt=entry["photo"]["alt"], icon=entry["slug"], display_order=order,
                        is_published=True, is_sample=True,
                    ),
                    images, entry["photo"],
                )
            if category.is_sample:
                categories_by_slug[category.slug] = category

        for order, entry in enumerate(products):
            category = categories_by_slug.get(entry["category"])
            if category is not None and not Product.objects.filter(slug=entry["slug"]).exists():
                self.seed_product(data, images, entry, category, order)

        if scope == "full":
            self.seed_cafe(data, images)

    def seed_product(self, data, images, entry, category, order):
        product = self.insert_with_image(
            Product(
                category=category, slug=entry["slug"], name=entry["name"],
                short_description=entry["description"], description=entry["description"],
                price_toman=entry["price"], image_alt=entry["photo"]["alt"], is_available=True,
                is_featured=entry["featured"], display_order=order, is_published=True, is_sample=True,
            ),
            images, entry["photo"],
        )
        for position, slug in enumerate(entry["ingredients"]):
            recipe = data["ingredients"][slug]
            ingredient = Ingredient.objects.filter(slug=slug).first()
            if ingredient is None:
                ingredient = Ingredient(slug=slug, name=recipe["name"], description=recipe["description"])
                if photo := recipe.get("photo"):
                    ingredient.image_alt = photo["alt"]
                    self.insert_with_image(ingredient, images, photo)
                else:
                    ingredient.full_clean()
                    ingredient.save(force_insert=True)
            ProductIngredient.objects.create(product=product, ingredient=ingredient, display_order=position)
        for slug in entry["allergens"]:
            allergen, _ = Allergen.objects.get_or_create(slug=slug, defaults={"name": data["allergens"][slug]})
            product.allergens.add(allergen)
        # Sample declarations exist for demonstration. No kitchen review is implied.
        for position, photo in enumerate(entry["additional_images"]):
            self.insert_with_image(
                ProductImage(product=product, image_alt=photo["alt"], display_order=position), images, photo,
            )

    def seed_cafe(self, data, images):
        if not CafeInformation.objects.exists():
            entry = data["cafe"]
            cafe = self.insert_with_image(
                CafeInformation(
                    name=entry["name"], introduction=entry["introduction"], story=entry["story"],
                    address=entry["address"], opening_note=entry["opening_note"], map_url=entry["map_url"],
                    hero_image_alt=entry["photo"]["alt"], is_sample=True, is_published=True,
                ),
                images, entry["photo"], field="hero_image",
            )
            OpeningHours.objects.bulk_create([
                OpeningHours(
                    cafe=cafe, day_of_week=day, opens_at=time.fromisoformat(entry["opens_at"]),
                    closes_at=time.fromisoformat(entry["closes_at"]),
                )
                for day in OpeningHours.Day.values
            ])

        for position, entry in enumerate(data["gallery"]):
            if not GalleryImage.objects.filter(demo_key=entry["key"]).exists():
                self.insert_with_image(
                    GalleryImage(
                        demo_key=entry["key"], title=entry["title"], image_alt=entry["photo"]["alt"],
                        display_order=position, is_sample=True, is_published=True,
                    ),
                    images, entry["photo"],
                )
