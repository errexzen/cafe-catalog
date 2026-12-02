from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator, RegexValidator, URLValidator
from django.db import models
from django.db.models import F, Q

from apps.content import PublishedContent, SampleContent
from apps.media import ImagePath, ValidatedImageField


web_url = URLValidator(schemes=["http", "https"])


class CafeInformation(SampleContent):
    id = models.PositiveSmallIntegerField(primary_key=True, default=1, editable=False)
    name = models.CharField("نام کافه", max_length=150)
    introduction = models.CharField("معرفی کوتاه", max_length=350)
    story = models.TextField("داستان کافه")
    logo = ValidatedImageField("نشان کافه", upload_to=ImagePath("cafe/logo"), blank=True)
    home_hero_image = ValidatedImageField("تصویر آغاز صفحهٔ اصلی", upload_to=ImagePath("cafe/home-hero"), blank=True)
    home_hero_image_alt = models.CharField("متن جایگزین تصویر صفحهٔ اصلی", max_length=250, blank=True)
    hero_image = ValidatedImageField("تصویر اصلی کافه", upload_to=ImagePath("cafe/hero"), blank=True)
    hero_image_alt = models.CharField("متن جایگزین تصویر اصلی", max_length=250, blank=True)
    address = models.TextField("نشانی")
    phone_number = models.CharField(
        "شماره تلفن", max_length=30, blank=True,
        validators=[RegexValidator(r"^\+?[\d ()-]+$", "شماره تلفن معتبر وارد کنید.")],
    )
    instagram_url = models.URLField("اینستاگرام", blank=True, validators=[web_url])
    telegram_url = models.URLField("تلگرام", blank=True, validators=[web_url])
    map_url = models.URLField("نشانی روی نقشه", blank=True, validators=[web_url])
    latitude = models.DecimalField(
        "عرض جغرافیایی", max_digits=9, decimal_places=6, null=True, blank=True,
        validators=[MinValueValidator(-90), MaxValueValidator(90)],
    )
    longitude = models.DecimalField(
        "طول جغرافیایی", max_digits=9, decimal_places=6, null=True, blank=True,
        validators=[MinValueValidator(-180), MaxValueValidator(180)],
    )
    opening_note = models.CharField("توضیح ساعت کاری", max_length=250, blank=True)
    is_published = models.BooleanField("منتشر شده", default=False)
    updated_at = models.DateTimeField("آخرین تغییر", auto_now=True)

    class Meta:
        constraints = [
            models.CheckConstraint(condition=Q(id=1), name="single_cafe_information"),
            models.CheckConstraint(
                condition=Q(latitude__isnull=True, longitude__isnull=True)
                | Q(latitude__gte=-90, latitude__lte=90, longitude__gte=-180, longitude__lte=180,
                    latitude__isnull=False, longitude__isnull=False),
                name="cafe_coordinates_pair_and_range",
            ),
        ]
        verbose_name = "اطلاعات کافه"
        verbose_name_plural = "اطلاعات کافه"

    def clean(self):
        super().clean()
        errors = {}
        if self.hero_image and not self.hero_image_alt:
            errors["hero_image_alt"] = "برای تصویر اصلی، متن جایگزین وارد کنید."
        if self.home_hero_image and not self.home_hero_image_alt:
            errors["home_hero_image_alt"] = "برای تصویر صفحهٔ اصلی، متن جایگزین وارد کنید."
        if (self.latitude is None) != (self.longitude is None):
            errors["longitude"] = "عرض و طول جغرافیایی باید با هم ثبت شوند."
        if errors:
            raise ValidationError(errors)

    def __str__(self):
        return self.name


class OpeningHours(models.Model):
    class Day(models.IntegerChoices):
        SATURDAY = 0, "شنبه"
        SUNDAY = 1, "یکشنبه"
        MONDAY = 2, "دوشنبه"
        TUESDAY = 3, "سه‌شنبه"
        WEDNESDAY = 4, "چهارشنبه"
        THURSDAY = 5, "پنجشنبه"
        FRIDAY = 6, "جمعه"

    cafe = models.ForeignKey(
        CafeInformation, on_delete=models.CASCADE, related_name="opening_hours", verbose_name="کافه"
    )
    day_of_week = models.PositiveSmallIntegerField("روز هفته", choices=Day)
    opens_at = models.TimeField("ساعت باز شدن", null=True, blank=True)
    closes_at = models.TimeField("ساعت بسته شدن", null=True, blank=True)
    is_closed = models.BooleanField("تعطیل", default=False)

    class Meta:
        ordering = ["day_of_week"]
        constraints = [
            models.UniqueConstraint(fields=["cafe", "day_of_week"], name="one_cafe_interval_per_day"),
            models.CheckConstraint(condition=Q(day_of_week__range=(0, 6)), name="opening_hours_weekday_range"),
            models.CheckConstraint(
                condition=Q(is_closed=True, opens_at__isnull=True, closes_at__isnull=True)
                | Q(is_closed=False, opens_at__isnull=False, closes_at__isnull=False, closes_at__gt=F("opens_at")),
                name="opening_hours_valid_interval",
            ),
        ]
        verbose_name = "ساعت کاری"
        verbose_name_plural = "ساعات کاری"

    def clean(self):
        super().clean()
        if self.is_closed:
            if self.opens_at is not None or self.closes_at is not None:
                raise ValidationError("برای روز تعطیل، ساعت باز و بسته شدن را خالی بگذارید.")
        elif self.opens_at is None or self.closes_at is None or self.closes_at <= self.opens_at:
            raise ValidationError("ساعت باز و بسته شدن را به ترتیب و در یک روز وارد کنید.")

    def __str__(self):
        return self.get_day_of_week_display()


class GalleryImage(PublishedContent):
    demo_key = models.SlugField(max_length=100, unique=True, null=True, editable=False)
    title = models.CharField("عنوان فارسی", max_length=150)
    image = ValidatedImageField("تصویر", upload_to=ImagePath("gallery"))
    image_alt = models.CharField("متن جایگزین تصویر", max_length=250)
    description = models.TextField("توضیح", blank=True)

    class Meta:
        ordering = ["display_order", "pk"]
        indexes = [models.Index(fields=["is_published", "display_order", "id"])]
        verbose_name = "تصویر گالری"
        verbose_name_plural = "تصاویر گالری"

    def __str__(self):
        return self.title
