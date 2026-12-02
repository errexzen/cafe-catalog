from rest_framework import serializers

from .models import CafeInformation, GalleryImage, OpeningHours


class OpeningHoursSerializer(serializers.ModelSerializer):
    day_name = serializers.CharField(source="get_day_of_week_display", read_only=True)
    opens_at = serializers.TimeField(format="%H:%M", read_only=True)
    closes_at = serializers.TimeField(format="%H:%M", read_only=True)

    class Meta:
        model = OpeningHours
        fields = ("day_of_week", "day_name", "opens_at", "closes_at", "is_closed")


class CafeSerializer(serializers.ModelSerializer):
    opening_hours = OpeningHoursSerializer(many=True, read_only=True)

    class Meta:
        model = CafeInformation
        fields = (
            "name", "introduction", "story", "logo", "hero_image", "hero_image_alt",
            "home_hero_image", "home_hero_image_alt",
            "address", "phone_number", "instagram_url", "telegram_url", "map_url",
            "latitude", "longitude", "opening_note", "opening_hours", "updated_at",
        )


class GallerySerializer(serializers.ModelSerializer):
    class Meta:
        model = GalleryImage
        fields = ("id", "title", "image", "image_alt", "description", "display_order")
