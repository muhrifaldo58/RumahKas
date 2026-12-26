export type Locale = "id" | "en" | "ar";
export const DEFAULT_LOCALE: Locale = "id";

export const DICT: Record<Locale, Record<string, string>> = {
  id: {
    title: "RumahKas",
    subtitle: "Keuangan Rumah Tangga",
    balance: "Saldo Aktif",
    income: "Pemasukan",
    expense: "Pengeluaran",
    surplus: "Surplus Bulan Ini",
    save: "Simpan Transaksi",
    category: "Kategori",
    amount: "Nominal",
    note: "Catatan (opsional)",
    wallet: "Dompet",
    lang: "Bahasa"
  },
  en: {
    title: "RumahKas",
    subtitle: "Household Finance",
    balance: "Active Balance",
    income: "Income",
    expense: "Expense",
    surplus: "Monthly Surplus",
    save: "Save Transaction",
    category: "Category",
    amount: "Amount",
    note: "Note (optional)",
    wallet: "Wallet",
    lang: "Language"
  },
  ar: {
    title: "رُماكاس",
    subtitle: "مالية الأسرة",
    balance: "الرصيد النشط",
    income: "الدخل",
    expense: "المصروفات",
    surplus: "فائض الشهر",
    save: "حفظ المعاملة",
    category: "الفئة",
    amount: "المبلغ",
    note: "ملاحظة (اختياري)",
    wallet: "المحفظة",
    lang: "اللغة"
  }
};

export function setDocumentLocale(locale: Locale) {
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
}
