export type Currency = "IDR" | "SAR";

export function formatMoney(amount: number, currency: Currency, locale = "id-ID") {
  const map: Record<Currency, string> = {
    IDR: "id-ID",
    SAR: "ar-SA"
  };
  return new Intl.NumberFormat(map[currency] ?? locale, {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "IDR" ? 0 : 2
  }).format(amount);
}
