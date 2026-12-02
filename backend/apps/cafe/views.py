from django.shortcuts import get_object_or_404
from rest_framework.generics import ListAPIView, RetrieveAPIView

from .queries import public_cafes, public_gallery
from .serializers import CafeSerializer, GallerySerializer


class GalleryList(ListAPIView):
    serializer_class = GallerySerializer

    def get_queryset(self):
        return public_gallery()


class CafeDetail(RetrieveAPIView):
    serializer_class = CafeSerializer

    def get_object(self):
        return get_object_or_404(public_cafes(), pk=1)
