from django.db.models import Exists, OuterRef
from rest_framework.exceptions import ValidationError
from rest_framework.filters import SearchFilter
from rest_framework.generics import ListAPIView, RetrieveAPIView

from .models import Ingredient
from .queries import public_categories, public_product_details, public_products
from .serializers import CategorySerializer, IngredientSerializer, ProductDetailSerializer, ProductListSerializer


class PublicCategories:
    serializer_class = CategorySerializer

    def get_queryset(self):
        return public_categories()


class CategoryList(PublicCategories, ListAPIView):
    filter_backends = [SearchFilter]
    search_fields = ["name", "slug", "description"]


class CategoryDetail(PublicCategories, RetrieveAPIView):
    lookup_field = "slug"


class ProductList(ListAPIView):
    serializer_class = ProductListSerializer
    filter_backends = [SearchFilter]
    search_fields = ["name", "slug", "short_description", "description", "ingredients__name", "category__name"]

    def get_queryset(self):
        products = public_products().select_related("category")
        if category_slug := self.request.query_params.get("category"):
            products = products.filter(category__slug=category_slug)
        for parameter, field in (("available", "is_available"), ("featured", "is_featured")):
            value = self.request.query_params.get(parameter)
            if value is not None:
                if value not in ("true", "false"):
                    raise ValidationError({parameter: "مقدار باید true یا false باشد."})
                products = products.filter(**{field: value == "true"})
        return products


class ProductDetail(RetrieveAPIView):
    serializer_class = ProductDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return public_product_details()


class IngredientList(ListAPIView):
    serializer_class = IngredientSerializer
    filter_backends = [SearchFilter]
    search_fields = ["name", "slug", "description"]

    def get_queryset(self):
        return Ingredient.objects.filter(
            Exists(public_products().filter(ingredient_assignments__ingredient_id=OuterRef("pk")))
        )
