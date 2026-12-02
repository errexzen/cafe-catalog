from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

from apps.cafe.views import CafeDetail, GalleryList
from apps.catalog.views import CategoryDetail, CategoryList, IngredientList, ProductDetail, ProductList
from apps.website import not_found, server_error

handler404 = not_found
handler500 = server_error

admin.site.site_header = "BrewNest Management"
admin.site.site_title = "BrewNest Management"
admin.site.index_title = "مدیریت منو و اطلاعات کافه"

api_patterns = [
    path("categories/", CategoryList.as_view(), name="category-list"),
    path("categories/<slug:slug>/", CategoryDetail.as_view(), name="category-detail"),
    path("products/", ProductList.as_view(), name="product-list"),
    path("products/<slug:slug>/", ProductDetail.as_view(), name="product-detail"),
    path("ingredients/", IngredientList.as_view(), name="ingredient-list"),
    path("gallery/", GalleryList.as_view(), name="gallery-list"),
    path("cafe/", CafeDetail.as_view(), name="cafe-detail"),
]
urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", include((api_patterns, "public_api"), namespace="api-v1")),
    path("", include("config.website_urls")),
]
if settings.SERVE_LOCAL_MEDIA:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
