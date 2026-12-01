const formatter = new Intl.NumberFormat("fa-IR");

export function formatNumber(number: number) {
  return formatter.format(number);
}

export function formatPrice(price: number) {
  return `${formatNumber(price)} تومان`;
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
