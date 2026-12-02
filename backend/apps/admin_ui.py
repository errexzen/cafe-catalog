from django.contrib import admin
from django.utils.html import format_html


def image_preview(image):
    if not image:
        return "—"
    return format_html(
        '<img src="{}" alt="" width="68" height="48" style="object-fit:contain;vertical-align:middle">',
        image.url,
    )


class StableSlugAdmin(admin.ModelAdmin):
    prepopulated_fields = {"slug": ("name",)}

    def get_readonly_fields(self, request, obj=None):
        fields = super().get_readonly_fields(request, obj)
        return (*fields, "slug") if obj else fields

    def get_prepopulated_fields(self, request, obj=None):
        return {} if obj else super().get_prepopulated_fields(request, obj)


class ImagePreviewAdmin(admin.ModelAdmin):
    @admin.display(description="پیش‌نمایش")
    def preview(self, obj):
        return image_preview(obj.image) if obj else "—"
