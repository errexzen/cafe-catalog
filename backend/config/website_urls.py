from django.urls import path

from apps import website

app_name = "website"
urlpatterns = [
    path("", website.home, name="home"),
    path("menu/", website.menu, name="menu"),
    path("menu/<slug:slug>/", website.category, name="category"),
    path("product/<slug:slug>/", website.product, name="product"),
    path("story/", website.story, name="story"),
    path("gallery/", website.gallery, name="gallery"),
    path("contact/", website.contact, name="contact"),
]
