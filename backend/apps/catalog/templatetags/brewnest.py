import re
from urllib.parse import urlsplit

from django import template

register = template.Library()
PERSIAN_DIGITS = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")
ASCII_DIGITS = str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789")


@register.filter
def digits(value):
    return str(value).translate(PERSIAN_DIGITS)


@register.filter
def number(value):
    return digits(f"{int(value):,}".replace(",", "٬"))


@register.filter
def toman(value):
    return f"{number(value)} تومان"


@register.filter
def phone_digits(value):
    return re.sub(r"[^0-9+]", "", value.translate(ASCII_DIGITS))


@register.filter
def image_url(image):
    return image.url if image else ""


@register.filter
def web_url(value):
    try:
        url = urlsplit(value)
        if url.scheme in ("http", "https") and url.hostname and not url.username and not url.password:
            return value
    except ValueError:
        pass
    return ""


@register.filter
def hours_label(row):
    if row.is_closed:
        return "تعطیل"
    if row.opens_at and row.closes_at:
        start = digits(row.opens_at.strftime("%H:%M"))
        end = digits(row.closes_at.strftime("%H:%M"))
        return f"از {start} تا {end}"
    return "ثبت نشده"
