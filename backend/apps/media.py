from io import BytesIO
from pathlib import Path
from uuid import uuid4

from django.core.exceptions import ValidationError
from django.db import models
from django.utils.deconstruct import deconstructible
from PIL import Image, UnidentifiedImageError

MAX_UPLOAD_BYTES = 8 * 1024 * 1024
MAX_IMAGE_PIXELS = 20_000_000
IMAGE_FORMATS = {".jpg": "JPEG", ".jpeg": "JPEG", ".png": "PNG", ".webp": "WEBP"}


@deconstructible
class ImagePath:
    def __init__(self, directory):
        self.directory = directory

    def __call__(self, instance, filename):
        extension = Path(filename).suffix.lower()
        return f"{self.directory}/{uuid4().hex}{extension}"


def validate_image(upload):
    # Validate new uploads. Editing a price must not read an existing blob from storage.
    if getattr(upload, "_committed", False):
        return
    if upload.size > MAX_UPLOAD_BYTES:
        raise ValidationError("حجم تصویر باید حداکثر ۸ مگابایت باشد.")
    expected_format = IMAGE_FORMATS.get(Path(upload.name).suffix.lower())
    if not expected_format:
        raise ValidationError("فقط تصاویر JPEG، PNG و WebP پذیرفته می‌شوند.")

    try:
        # Pillow can close its input on verify(), so use independent copies.
        upload.seek(0)
        data = upload.read(MAX_UPLOAD_BYTES + 1)
        if len(data) > MAX_UPLOAD_BYTES:
            raise ValidationError("حجم تصویر باید حداکثر ۸ مگابایت باشد.")
        with Image.open(BytesIO(data), formats=list(set(IMAGE_FORMATS.values()))) as image:
            if (
                image.format != expected_format
                or image.width * image.height > MAX_IMAGE_PIXELS
                or getattr(image, "is_animated", False)
            ):
                raise ValidationError("نوع، ابعاد یا تعداد فریم‌های تصویر معتبر نیست.")
            image.verify()
        with Image.open(BytesIO(data), formats=[expected_format]) as image:
            image.load()
    except (UnidentifiedImageError, OSError, SyntaxError, ValueError, Image.DecompressionBombError) as error:
        raise ValidationError("محتوای فایل تصویر معتبر نیست.") from error
    finally:
        upload.seek(0)


class ValidatedImageField(models.ImageField):
    default_validators = [validate_image]

    def pre_save(self, model_instance, add):
        image = getattr(model_instance, self.attname)
        if image and not image._committed:
            validate_image(image)
        return super().pre_save(model_instance, add)
