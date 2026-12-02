import type { Cafe } from "./catalog-types";
import { formatDigits } from "./persian";

export function formatHours({ opensAt, closesAt, closed }: Cafe["hours"][number]) {
  if (closed) return "تعطیل";
  return opensAt && closesAt ? `از ${formatDigits(opensAt)} تا ${formatDigits(closesAt)}` : "ثبت نشده";
}

export function commonHours(hours: Cafe["hours"]) {
  const first = hours[0];
  if (hours.length !== 7 || !first || !hours.every((row) =>
    row.opensAt === first.opensAt && row.closesAt === first.closesAt && row.closed === first.closed
  )) {
    return null;
  }
  return `هر روز، ${formatHours(first)}`;
}
