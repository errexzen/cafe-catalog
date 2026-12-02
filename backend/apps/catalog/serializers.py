from rest_framework import serializers

from .models import Allergen, Category, Ingredient, Product, ProductImage, ProductIngredient


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ("id", "slug", "name", "description", "image", "image_alt", "icon", "display_order")


class IngredientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ingredient
        fields = ("id", "slug", "name", "description", "image", "image_alt")


class ProductIngredientSerializer(serializers.ModelSerializer):
    ingredient = IngredientSerializer(read_only=True)

    class Meta:
        model = ProductIngredient
        fields = ("ingredient", "display_order")


class AllergenSerializer(serializers.ModelSerializer):
    class Meta:
        model = Allergen
        fields = ("slug", "name", "description")


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ("id", "image", "image_alt", "display_order")


class ProductListSerializer(serializers.ModelSerializer):
    category = serializers.SlugRelatedField(read_only=True, slug_field="slug")

    class Meta:
        model = Product
        fields = (
            "id", "slug", "category", "name", "short_description", "price_toman",
            "image", "image_alt", "is_available", "is_featured", "display_order",
        )


class ProductDetailSerializer(ProductListSerializer):
    ingredients = ProductIngredientSerializer(source="ingredient_assignments", many=True, read_only=True)
    allergens = AllergenSerializer(many=True, read_only=True)
    additional_images = ProductImageSerializer(many=True, read_only=True)

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + (
            "description", "ingredients", "allergens_reviewed", "allergens", "additional_images",
        )
