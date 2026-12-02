from django.conf import settings
from django.db import models


class SampleContent(models.Model):
    is_sample = models.BooleanField(
        "دادهٔ آزمایشی",
        default=False,
        help_text="این محتوا برای نمونه است و در تنظیمات تولید نمایش داده نمی‌شود.",
    )

    class Meta:
        abstract = True


def exclude_samples(queryset):
    if settings.ALLOW_DEMO_CONTENT:
        return queryset
    return queryset.filter(is_sample=False)


class PublishedContent(SampleContent):
    is_published = models.BooleanField("منتشر شده", default=False)
    display_order = models.PositiveIntegerField("ترتیب نمایش", default=0)

    class Meta:
        abstract = True


class Timestamped(models.Model):
    created_at = models.DateTimeField("زمان ایجاد", auto_now_add=True)
    updated_at = models.DateTimeField("آخرین تغییر", auto_now=True)

    class Meta:
        abstract = True
