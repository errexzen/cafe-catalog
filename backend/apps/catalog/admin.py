from django.contrib import admin

from apps.admin_ui import ImagePreviewAdmin, StableSlugAdmin

from .models import Allergen, Category, Ingredient, Product, ProductAllergen, ProductImage, ProductIngredient


@admin.register(Category)
class CategoryAdmin(StableSlugAdmin, ImagePreviewAdmin):
    list_display = ("name", "preview", "slug", "display_order", "is_published", "is_sample", "updated_at")
    list_editable = ("display_order",)
    list_filter = ("is_published", "is_sample")
    search_fields = ("name", "slug", "description")
    readonly_fields = ("preview", "created_at", "updated_at")
    fieldsets = (
        ("دسته", {"fields": ("name", "slug", "description", "icon")}),
        ("تصویر", {"fields": ("image", "image_alt", "preview")}),
        ("انتشار", {"fields": ("display_order", "is_published", "is_sample", "created_at", "updated_at")}),
    )


@admin.register(Ingredient)
class IngredientAdmin(StableSlugAdmin, ImagePreviewAdmin):
    list_display = ("name", "slug", "preview")
    search_fields = ("name", "slug", "description")
    readonly_fields = ("preview",)


@admin.register(Allergen)
class AllergenAdmin(StableSlugAdmin):
    list_display = ("name", "slug")
    search_fields = ("name", "slug", "description")


class ProductIngredientInline(admin.TabularInline):
    model = ProductIngredient
    autocomplete_fields = ("ingredient",)
    extra = 0


class ProductAllergenInline(admin.TabularInline):
    model = ProductAllergen
    autocomplete_fields = ("allergen",)
    extra = 0
    verbose_name = "مادهٔ حساسیت‌زای محصول"
    verbose_name_plural = "مواد حساسیت‌زای محصول"


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 0
    readonly_fields = ("preview",)
    fields = ("image", "image_alt", "display_order", "preview")
    preview = ImagePreviewAdmin.preview


@admin.register(Product)
class ProductAdmin(StableSlugAdmin, ImagePreviewAdmin):
    list_display = (
        "name", "preview", "category", "price_toman", "is_available", "is_published",
        "is_featured", "display_order", "is_sample", "updated_at",
    )
    list_editable = ("display_order",)
    list_filter = ("category", "is_available", "is_published", "is_featured", "allergens_reviewed", "is_sample")
    search_fields = ("name", "slug", "short_description", "description")
    list_select_related = ("category",)
    autocomplete_fields = ("category",)
    readonly_fields = ("preview", "created_at", "updated_at")
    inlines = (ProductIngredientInline, ProductAllergenInline, ProductImageInline)
    fieldsets = (
        ("محصول", {"fields": ("category", "name", "slug", "short_description", "description")}),
        ("قیمت و نمایش", {"fields": (
            "price_toman", "is_available", "is_published", "is_featured", "display_order", "is_sample",
        )}),
        ("تصویر اصلی", {"fields": ("image", "image_alt", "preview")}),
        ("حساسیت‌زا و سوابق", {"fields": ("allergens_reviewed", "created_at", "updated_at")}),
    )
