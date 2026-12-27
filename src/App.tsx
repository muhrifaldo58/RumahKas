import { useEffect, useMemo, useState } from "react";
import { supabase } from "./core/supabase";
import { formatMoney, type Currency } from "./core/currency";
import { DICT, setDocumentLocale, type Locale } from "./core/i18n";

type Tx = {
  id: string;
  type: "income" | "expense";
  category: string;
  amount: number;
  currency: Currency;
  note?: string;
  tx_date: string;
};

const HOUSEHOLD_ID = "GANTI_UUID_HOUSEHOLD";
const DEFAULT_WALLET_ID = "GANTI_UUID_WALLET";

export default function App() {
  const [locale, setLocale] = useState<Locale>("id");
  const [currency, setCurrency] = useState<Currency>("IDR");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [category, setCategory] = useState("Belanja Dapur");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [txs, setTxs] = useState<Tx[]>([]);

  const t = DICT[locale];

  useEffect(() => {
    setDocumentLocale(locale);
  }, [locale]);

  async function loadTransactions() {
    const { data } = await supabase
      .from("transactions")
      .select("id,type,category,amount,note,tx_date,wallets(currency)")
      .order("tx_date", { ascending: false })
      .limit(30);

    if (data) {
      const mapped: Tx[] = data.map((row: any) => ({
        id: row.id,
        type: row.type,
        category: row.category,
        amount: Number(row.amount),
        currency: (row.wallets?.currency as Currency) ?? "IDR",
        note: row.note,
        tx_date: row.tx_date
      }));
      setTxs(mapped);
    }
  }

  useEffect(() => {
    loadTransactions();
    const channel = supabase
      .channel("tx-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "transactions" }, () => {
        loadTransactions();
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const summary = useMemo(() => {
    const filtered = txs.filter((x) => x.currency === currency);
    const income = filtered.filter((x) => x.type === "income").reduce((a, b) => a + b.amount, 0);
    const expense = filtered.filter((x) => x.type === "expense").reduce((a, b) => a + b.amount, 0);
    return { income, expense, surplus: income - expense, filtered };
  }, [txs, currency]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num <= 0) return;

    const { data: auth } = await supabase.auth.getUser();
    await supabase.from("transactions").insert({
      household_id: HOUSEHOLD_ID,
      wallet_id: DEFAULT_WALLET_ID,
      type,
      category,
      amount: num,
      note: note || null,
      created_by: auth.user?.id ?? null
    });

    setAmount("");
    setNote("");
    loadTransactions();
  }

  return (
    <main style={{ maxWidth: 680, margin: "0 auto", padding: 16, fontFamily: "sans-serif" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div>
          <h1 style={{ margin: 0 }}>{t.title}</h1>
          <small>{t.subtitle}</small>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <select value={locale} onChange={(e) => setLocale(e.target.value as Locale)} aria-label={t.lang}>
            <option value="id">Indonesia</option>
            <option value="en">English</option>
            <option value="ar">العربية</option>
          </select>
          <select value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
            <option value="IDR">IDR</option>
            <option value="SAR">SAR</option>
          </select>
        </div>
      </header>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 16 }}>
        <div><small>{t.income}</small><div><strong>{formatMoney(summary.income, currency)}</strong></div></div>
        <div><small>{t.expense}</small><div><strong>{formatMoney(summary.expense, currency)}</strong></div></div>
        <div><small>{t.surplus}</small><div><strong>{formatMoney(summary.surplus, currency)}</strong></div></div>
      </section>

      <form onSubmit={handleAdd} style={{ display: "grid", gap: 8, marginTop: 16 }}>
        <div style={{ display: "flex", gap: 8 }}>
          <select value={type} onChange={(e) => setType(e.target.value as "income" | "expense")}>
            <option value="expense">{t.expense}</option>
            <option value="income">{t.income}</option>
          </select>
          <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder={t.category} required />
        </div>
        <input
          type="number"
          min="1"
          step="any"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder={t.amount}
          required
        />
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.note} />
        <button type="submit">{t.save}</button>
      </form>

      <ul style={{ marginTop: 20, padding: 0, listStyle: "none" }}>
        {summary.filtered.map((item) => (
          <li key={item.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #eee" }}>
            <div>
              <strong>{item.category}</strong> {item.note ? <small>— {item.note}</small> : null}
              <div><small>{item.tx_date}</small></div>
            </div>
            <strong>{item.type === "expense" ? "-" : "+"}{formatMoney(item.amount, item.currency)}</strong>
          </li>
        ))}
      </ul>
    </main>
  );
}
