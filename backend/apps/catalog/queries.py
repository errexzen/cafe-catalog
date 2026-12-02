import re
import unicodedata

from django.conf import settings
from django.db.models import Exists, OuterRef, Prefetch, Q
from django.utils.text import smart_split

from apps.content import exclude_samples

from .models import Category, Product, ProductIngredient


def public_categories():
    return exclude_samples(Category.objects.filter(is_published=True))


def public_products():
    products = exclude_samples(Product.objects.filter(is_published=True, category__is_published=True))
    if not settings.ALLOW_DEMO_CONTENT:
        products = products.filter(category__is_sample=False)
    return products


def public_product_details():
    return public_products().select_related("category").prefetch_related(
        Prefetch("ingredient_assignments", queryset=ProductIngredient.objects.select_related("ingredient")),
        "allergens",
        "additional_images",
    )


def normalize_search(query):
    normalized = unicodedata.normalize("NFKC", query).lower()
    normalized = normalized.translate(str.maketrans("يىك", "ییک"))
    normalized = re.sub(r"[\u064B-\u065F\u0670ـ]", "", normalized)
    return re.sub(r"[\s\u200c\u200d-]+", " ", normalized).strip()


def search_public_products(query):
    products = public_products()
    for word in smart_split(query):
        term = word.strip("\"'")
        if not term:
            continue
        ingredient_match = ProductIngredient.objects.filter(
            product_id=OuterRef("pk"), ingredient__name__icontains=term
        )
        products = products.filter(
            Q(name__icontains=term)
            | Q(slug__icontains=term)
            | Q(short_description__icontains=term)
            | Q(description__icontains=term)
            | Q(category__name__icontains=term)
            | Exists(ingredient_match)
        )
    return products
