from apps.content import exclude_samples

from .models import CafeInformation, GalleryImage


def public_cafes():
    return exclude_samples(CafeInformation.objects.filter(is_published=True)).prefetch_related(
        "opening_hours"
    )


def public_gallery():
    return exclude_samples(GalleryImage.objects.filter(is_published=True))
