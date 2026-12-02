from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import Q

from apps.content import PublishedContent, Timestamped
from apps.media import ImagePath, ValidatedImageField


class Category(PublishedContent, Timestamped):
    class Icon(models.TextChoices):
        COFFEE = "coffee", "قهوه"
        BEVERAGES = "beverages", "نوشیدنی"
        DESSERTS = "desserts", "دسر"
        FOOD = "food", "غذا"

    name = models.CharField("نام فارسی", max_length=120)
    slug = models.SlugField("شناسهٔ لاتین", max_length=100, unique=True)
    description = models.CharField("توضیح کوتاه", max_length=300)
    image = ValidatedImageField("تصویر دسته", upload_to=ImagePath("categories"))
    image_alt = models.CharField("متن جایگزین تصویر", max_length=250)
    icon = models.CharField("نماد", max_length=20, choices=Icon, default=Icon.COFFEE)

    class Meta:
        ordering = ["display_order", "slug"]
        indexes = [models.Index(fields=["is_published", "display_order", "slug"])]
        verbose_name = "دسته"
        verbose_name_plural = "دسته‌ها"

    def __str__(self):
        return self.name


class Ingredient(models.Model):
    name = models.CharField("نام فارسی", max_length=120)
    slug = models.SlugField("شناسهٔ لاتین", max_length=100, unique=True)
    description = models.TextField("توضیح", blank=True)
    image = ValidatedImageField("تصویر", upload_to=ImagePath("ingredients"), blank=True)
    image_alt = models.CharField("متن جایگزین تصویر", max_length=250, blank=True)

    class Meta:
        ordering = ["slug"]
        verbose_name = "ترکیب"
        verbose_name_plural = "ترکیبات"

    def clean(self):
        super().clean()
        if self.image and not self.image_alt:
            raise ValidationError({"image_alt": "برای تصویر، متن جایگزین وارد کنید."})

    def __str__(self):
        return self.name


class Allergen(models.Model):
    name = models.CharField("نام فارسی", max_length=120)
    slug = models.SlugField("شناسهٔ لاتین", max_length=100, unique=True)
    description = models.TextField("توضیح", blank=True)

    class Meta:
        ordering = ["slug"]
        verbose_name = "مادهٔ حساسیت‌زا"
        verbose_name_plural = "مواد حساسیت‌زا"

    def __str__(self):
        return self.name


class Product(PublishedContent, Timestamped):
    category = models.ForeignKey(
        Category, on_delete=models.PROTECT, related_name="products", verbose_name="دسته"
    )
    name = models.CharField("نام فارسی", max_length=160)
    slug = models.SlugField("شناسهٔ لاتین", max_length=120, unique=True)
    short_description = models.CharField("توضیح کوتاه", max_length=300)
    description = models.TextField("توضیح کامل")
    price_toman = models.PositiveIntegerField("قیمت (تومان)")
    image = ValidatedImageField("تصویر اصلی", upload_to=ImagePath("products/main"))
    image_alt = models.CharField("متن جایگزین تصویر", max_length=250)
    is_available = models.BooleanField("موجود", default=True)
    is_featured = models.BooleanField("ویژهٔ کافه", default=False)
    ingredients = models.ManyToManyField(Ingredient, through="ProductIngredient")
    allergens = models.ManyToManyField(
        Allergen, through="ProductAllergen", blank=True, verbose_name="مواد حساسیت‌زا"
    )
    allergens_reviewed = models.BooleanField(
        "اطلاعات حساسیت‌زا بررسی شده",
        default=False,
        help_text="پس از بررسی مواد و تماس احتمالی آن‌ها با یکدیگر فعال کنید. فهرست خالی به معنی تضمین نبود حساسیت‌زا نیست.",
    )

    class Meta:
        ordering = ["display_order", "slug"]
        constraints = [
            models.CheckConstraint(condition=Q(price_toman__gte=0), name="product_toman_nonnegative"),
        ]
        indexes = [
            models.Index(fields=["is_published", "display_order", "slug"]),
            models.Index(fields=["category", "is_published", "display_order", "slug"]),
        ]
        verbose_name = "محصول"
        verbose_name_plural = "محصولات"

    def __str__(self):
        return self.name


class ProductIngredient(models.Model):
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name="ingredient_assignments", verbose_name="محصول"
    )
    ingredient = models.ForeignKey(Ingredient, on_delete=models.PROTECT, verbose_name="ترکیب")
    display_order = models.PositiveIntegerField("ترتیب نمایش", default=0)

    class Meta:
        ordering = ["display_order", "pk"]
        constraints = [
            models.UniqueConstraint(fields=["product", "ingredient"], name="unique_product_ingredient"),
        ]
        verbose_name = "ترکیب محصول"
        verbose_name_plural = "ترکیبات محصول"


class ProductAllergen(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, verbose_name="محصول")
    allergen = models.ForeignKey(Allergen, on_delete=models.PROTECT, verbose_name="مادهٔ حساسیت‌زا")

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["product", "allergen"], name="unique_product_allergen"),
        ]


class ProductImage(models.Model):
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name="additional_images", verbose_name="محصول"
    )
    image = ValidatedImageField("تصویر", upload_to=ImagePath("products/additional"))
    image_alt = models.CharField("متن جایگزین تصویر", max_length=250)
    display_order = models.PositiveIntegerField("ترتیب نمایش", default=0)

    class Meta:
        ordering = ["display_order", "pk"]
        verbose_name = "تصویر تکمیلی"
        verbose_name_plural = "تصاویر تکمیلی"
