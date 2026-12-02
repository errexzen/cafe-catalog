const formatter = new Intl.NumberFormat("fa-IR");

export function formatNumber(number: number) {
  return formatter.format(number);
}

export function formatPrice(price: number) {
  return `${formatNumber(price)} تومان`;
}

export function formatDigits(value: string) {
  return value.replace(/[0-9]/g, (digit) => formatNumber(Number(digit)));
}

export function phoneDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[^0-9+]/g, "");
}

export function normalizeSearch(text: string) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u064B-\u065F\u0670ـ]/g, "")
    .replace(/[\s\u200c\u200d-]+/g, " ")
    .trim();
}
