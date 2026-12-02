from django.contrib import admin

from apps.admin_ui import ImagePreviewAdmin, image_preview

from .models import CafeInformation, GalleryImage, OpeningHours


class OpeningHoursInline(admin.TabularInline):
    model = OpeningHours
    extra = 0
    max_num = 7


@admin.register(CafeInformation)
class CafeInformationAdmin(admin.ModelAdmin):
    list_display = ("name", "address", "is_published", "is_sample", "updated_at")
    search_fields = ("name", "address")
    readonly_fields = ("hero_preview", "logo_preview", "updated_at")
    inlines = (OpeningHoursInline,)
    fieldsets = (
        ("معرفی", {"fields": ("name", "introduction", "story")}),
        ("تصاویر", {"fields": (
            "logo", "logo_preview", "home_hero_image", "home_hero_image_alt",
            "hero_image", "hero_image_alt", "hero_preview",
        )}),
        ("تماس و نشانی", {"fields": (
            "address", "phone_number", "map_url", "latitude", "longitude", "instagram_url", "telegram_url",
        )}),
        ("ساعت کاری و انتشار", {"fields": ("opening_note", "is_published", "is_sample", "updated_at")}),
    )

    def has_add_permission(self, request):
        return super().has_add_permission(request) and not CafeInformation.objects.exists()

    @admin.display(description="پیش‌نمایش تصویر اصلی")
    def hero_preview(self, obj):
        return image_preview(obj.hero_image) if obj else "—"

    @admin.display(description="پیش‌نمایش نشان")
    def logo_preview(self, obj):
        return image_preview(obj.logo) if obj else "—"


@admin.register(GalleryImage)
class GalleryImageAdmin(ImagePreviewAdmin):
    list_display = ("title", "preview", "display_order", "is_published", "is_sample")
    list_editable = ("display_order",)
    list_filter = ("is_published", "is_sample")
    search_fields = ("title", "image_alt", "description")
    readonly_fields = ("preview",)
