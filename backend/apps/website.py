from functools import wraps
import logging

from django.conf import settings
from django.contrib.staticfiles.storage import staticfiles_storage
from django.db import DatabaseError
from django.http import Http404
from django.shortcuts import get_object_or_404, render
from django.urls import reverse
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_safe

from apps.cafe.queries import public_cafes, public_gallery
from apps.catalog.queries import (
    normalize_search, public_categories, public_product_details, public_products, search_public_products,
)
from apps.catalog.templatetags.brewnest import hours_label, image_url

logger = logging.getLogger(__name__)
NAVIGATION = (
    ("home", "خانه"),
    ("menu", "منو"),
    ("story", "داستان ما"),
    ("gallery", "گالری"),
    ("contact", "تماس با ما"),
)
COFFEE_STAGES = (
    ("beans", "دانه‌های برگزیده", "دانه‌های برشتهٔ قهوه را با دقت انتخاب می‌کنیم."),
    ("ground", "تازه آسیاب‌شده", "دانه‌ها درست پیش از دم‌آوری آسیاب می‌شوند."),
    ("brew", "عصاره‌گیری با دقت", "اسپرسو با جریان آرام و کرمای طلایی عصاره‌گیری می‌شود."),
    ("serve", "آماده برای شما", "قهوه در فنجان با فوم شیر و طرح لاته سرو می‌شود."),
)
INGREDIENT_IMAGES = {
    "double-espresso": "images/ingredient-coffee.webp",
    "whole-milk": "images/ingredient-milk.webp",
    "caramel-sauce": "images/ingredient-caramel.webp",
    "ice": "images/ingredient-ice.webp",
}


def render_page(request, template_name, context=None, *, status=200, include_cafe=True):
    context = dict(context or {})
    cafe = public_cafes().first() if include_cafe else None
    hours = list(cafe.opening_hours.all()) if cafe else []
    daily_hours = ""
    if len(hours) == 7:
        first = hours_label(hours[0])
        if all(hours_label(row) == first for row in hours):
            daily_hours = f"هر روز، {first}"
    context.update(
        cafe=cafe,
        hours=hours,
        daily_hours=daily_hours,
        navigation=[(reverse(f"website:{name}"), label) for name, label in NAVIGATION],
        home_url=reverse("website:home"),
        menu_url=reverse("website:menu"),
    )
    return render(request, template_name, context, status=status)


def not_found(request, exception=None):
    return render_page(
        request, "errors/404.html", {"page_title": "صفحه پیدا نشد"}, status=404, include_cafe=False
    )


def server_error(request, status=500):
    return render_page(
        request, "errors/500.html", {"page_title": "منو در دسترس نیست"},
        status=status, include_cafe=False,
    )


def public_error_pages(get_response):
    def middleware(request):
        response = get_response(request)
        reserved = ("/admin/", "/api/", settings.STATIC_URL, settings.MEDIA_URL)
        if (
            response.status_code == 404
            and request.resolver_match is None
            and not request.path_info.startswith(reserved)
        ):
            return not_found(request)
        return response

    return middleware


def public_page(view):
    @never_cache
    @require_safe
    @wraps(view)
    def wrapped(request, *args, **kwargs):
        try:
            return view(request, *args, **kwargs)
        except Http404:
            return not_found(request)
        except DatabaseError:
            logger.exception("Could not read the public BrewNest catalog")
            return server_error(request, status=503)

    return wrapped


@public_page
def home(request):
    return render_page(request, "home.html", {
        "categories": public_categories(),
        "coffee_stages": COFFEE_STAGES,
    })


@public_page
def menu(request):
    query = request.GET.get("q", "")[:120]
    normalized = normalize_search(query)
    products = list(search_public_products(normalized)) if normalized else []
    context = {"query": query, "products": products}
    if request.GET.get("fragment") == "search":
        return render(request, "components/search-results.html", context)
    context.update(
        page_title="منو",
        show_search=bool(query or request.GET.get("search")),
        has_query=bool(normalized),
        categories=public_categories(),
    )
    return render_page(request, "menu.html", context)


@public_page
def category(request, slug):
    categories = list(public_categories())
    selected = next((category for category in categories if category.slug == slug), None)
    if selected is None:
        raise Http404
    return render_page(request, "category.html", {
        "page_title": selected.name,
        "page_description": selected.description,
        "selected_category": selected,
        "categories": categories,
        "products": public_products().filter(category=selected),
    })


@public_page
def product(request, slug):
    item = get_object_or_404(public_product_details(), slug=slug)
    ingredients = []
    for assignment in item.ingredient_assignments.all():
        ingredient = assignment.ingredient
        src = image_url(ingredient.image)
        if not src and ingredient.slug in INGREDIENT_IMAGES:
            src = staticfiles_storage.url(INGREDIENT_IMAGES[ingredient.slug])
        ingredients.append({"ingredient": ingredient, "src": src})

    return render_page(request, "product.html", {
        "page_title": item.name,
        "page_description": item.description,
        "product": item,
        "ingredients": ingredients,
        "illustrated": any(entry["src"] for entry in ingredients),
        "allergens": "، ".join(allergen.name for allergen in item.allergens.all()),
        "category_url": reverse("website:category", args=[item.category.slug]),
        "category_back_label": f"بازگشت به دستهٔ {item.category.name}",
    })


@public_page
def gallery(request):
    return render_page(request, "gallery.html", {"page_title": "گالری", "photos": public_gallery()})


@public_page
def story(request):
    return render_page(request, "story.html", {"page_title": "داستان ما"})


@public_page
def contact(request):
    return render_page(request, "contact.html", {"page_title": "تماس با ما"})
