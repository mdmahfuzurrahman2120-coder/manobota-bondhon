"use client";

import { useCallback, useEffect, useState } from "react";
import { HandHeart, Copy, Check, Phone, Landmark, ShieldCheck, TrendingUp, TrendingDown, Wallet, Settings2, Send } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { bnCurrency, bnNum, formatDateBn } from "@/lib/constants";
import Modal, { inputCls } from "@/components/Modal";

type LedgerRow = {
  id: string; type: string; amount: number; donor_name: string | null;
  method: string | null; trx_id: string | null; note: string | null; created_at: string;
};
type PaymentSettings = {
  complaint_phone: string | null;
  bikash_number: string | null; bikash_type: string | null; bikash_instructions: string | null;
  nagad_number: string | null; nagad_type: string | null; nagad_instructions: string | null;
  bank_name: string | null; bank_account_name: string | null; bank_account_number: string | null;
  bank_branch: string | null; bank_instructions: string | null;
};

const METHOD_BN: Record<string, string> = {
  bikash: "বিকাশ", nagad: "নগদ", bank: "ব্যাংক", cash: "ক্যাশ",
};

export default function DonationsPage() {
  const [ledger, setLedger] = useState<LedgerRow[]>([]);
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [tab, setTab] = useState<"bikash" | "nagad" | "bank">("bikash");
  const [copiedKey, setCopiedKey] = useState("");
  const [form, setForm] = useState({ donor_name: "", phone: "", amount: "", method: "bikash", trx_id: "", note: "" });
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  // admin
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminTab, setAdminTab] = useState<"expense" | "settings">("expense");
  const [expense, setExpense] = useState({ amount: "", note: "" });
  const [psForm, setPsForm] = useState<PaymentSettings | null>(null);

  const load = useCallback(async () => {
    const [{ data: l }, { data: s }] = await Promise.all([
      supabase.from("ledger").select("*").order("created_at", { ascending: false }).limit(300),
      supabase.from("payment_settings").select("*").eq("id", 1).single(),
    ]);
    setLedger((l as LedgerRow[]) ?? []);
    if (s) { setSettings(s as PaymentSettings); setPsForm(s as PaymentSettings); }
  }, []);

  useEffect(() => {
    load();
    supabase.auth.getSession().then(({ data }) => {
      const email = data.session?.user?.email ?? "";
      setIsAdmin(email.split(",").some((e) => (process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "").split(",").map((x) => x.trim()).includes(e)));
    });
  }, [load]);

  const income = ledger.filter((r) => r.type === "income").reduce((s, r) => s + Number(r.amount), 0);
  const exp = ledger.filter((r) => r.type === "expense").reduce((s, r) => s + Number(r.amount), 0);

  function copy(value: string, key: string) {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1500);
  }

  async function submitDonation(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.from("ledger").insert({
      type: "income",
      amount: parseFloat(form.amount),
      donor_name: form.donor_name || null,
      phone: form.phone || null,
      method: form.method,
      trx_id: form.trx_id || null,
      note: form.note || null,
    });
    setBusy(false);
    if (!error) {
      setSent(true);
      setForm({ donor_name: "", phone: "", amount: "", method: "bikash", trx_id: "", note: "" });
      load();
      setTimeout(() => setSent(false), 5000);
    }
  }

  async function addExpense(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    await supabase.from("ledger").insert({ type: "expense", amount: parseFloat(expense.amount), note: expense.note || null, method: "cash" });
    setBusy(false);
    setExpense({ amount: "", note: "" });
    load();
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!psForm) return;
    setBusy(true);
    await supabase.from("payment_settings").update({ ...psForm, updated_at: new Date().toISOString() }).eq("id", 1);
    setBusy(false);
    load();
  }

  const tabData = [
    {
      key: "bikash" as const, label: "বিকাশ", color: "#E2136E", light: "bg-[#E2136E]",
      number: settings?.bikash_number, sub: settings?.bikash_type,
      steps: settings?.bikash_instructions ??
        "১) *247 ডায়াল করুন\n২) Send Money নির্বাচন করুন\n৩) নম্বর ও টাকার পরিমাণ লিখুন\n৪) রেফারেন্সে আপনার নাম দিন\n৫) পিন দিয়ে কনফার্ম করুন",
    },
    {
      key: "nagad" as const, label: "নগদ", color: "#F26522", light: "bg-[#F26522]",
      number: settings?.nagad_number, sub: settings?.nagad_type,
      steps: settings?.nagad_instructions ??
        "১) *167 ডায়াল করুন বা অ্যাপ খুলুন\n২) Send Money নির্বাচন করুন\n৩) নম্বর ও টাকার পরিমাণ লিখুন\n৪) রেফারেন্সে আপনার নাম দিন\n৫) পিন দিয়ে কনফার্ম করুন",
    },
    {
      key: "bank" as const, label: "ব্যাংক অ্যাকাউন্ট", color: "#0F172A", light: "bg-slate-800",
      number: settings?.bank_account_number, sub: settings?.bank_name,
      steps: settings?.bank_instructions ??
        "১) যেকোনো ব্যাংকের অ্যাপ/ব্রাঞ্চ থেকে টাকা পাঠান\n২) অ্যাকাউন্ট নাম ও নম্বর ব্যবহার করুন\n৩) ডিপোজিট স্লিপ সংরক্ষণ করুন\n৪) ফরমে ট্রানজেকশন আইডি দিন",
    },
  ];
  const active = tabData.find((t) => t.key === tab)!;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      {/* আবেগঘন বার্তা */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#220707] via-[#3d0c0a] to-[#8c130f] p-8 shadow-2xl">
        <div className="absolute inset-0 dot-grid opacity-50" aria-hidden />
        <div className="relative max-w-3xl">
          <HandHeart size={34} className="text-amber-300" />
          <h1 className="mt-3 font-heading text-3xl font-black text-white">আপনার অনুদান একটি পরিবারকে ফিরিয়ে দেয়</h1>
          <p className="mt-4 leading-relaxed text-red-50/90">
            আপনার সামান্য সাহায্যে কোনো অসহায় মানুষের জীবন বাঁচতে পারে। দুঃস্থ, গরিব ও দিন আনুপূর্ণিক মানুষের চিকিৎসায়
            এই ফান্ড ব্যবহার হয় — আর যেসব রক্তদাতা নিজের পকেট থেকে রক্ত পৌঁছে দিতে গিয়ে যাতায়াত খরচ বহন করতে পারেন না,
            দুস্থ রোগীর জন্য দৌড়ে আসা সেই ডোনারদের যাতায়াত খরচও এই ফান্ড থেকে মিটিয়ে দেওয়া হয়।
            প্রতিটি টাকার হিসাব নিচে সম্পূর্ণ প্রকাশ্য — আপনি নিজেই যাচাই করে নিতে পারবেন।
          </p>
        </div>
      </section>

      {/* পেমেন্ট ট্যাব */}
      <section className="mt-8 rounded-2xl border border-slate-800 bg-[#12141a] p-6 shadow-xl">
        <h2 className="font-heading text-xl font-bold text-white">কীভাবে অনুদান পাঠাবেন</h2>
        <div className="mt-4 grid grid-cols-3 gap-2 sm:max-w-md">
          {tabData.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              style={tab === t.key ? { backgroundColor: t.color } : undefined}
              className={`rounded-lg py-2.5 text-sm font-bold transition ${
                tab === t.key ? "text-white shadow-lg" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-700 bg-[#0d0f14] p-5">
            <p className="text-xs uppercase tracking-wider text-slate-500">{active.label} নম্বর{active.sub ? ` (${active.sub})` : ""}</p>
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="font-mono text-2xl font-bold text-white break-all">{active.number || "শীঘ্রই আসছে"}</span>
              {active.number && (
                <button onClick={() => copy(active.number!, active.key)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-bold text-white transition ${active.light} hover:opacity-90`}>
                  {copiedKey === active.key ? <Check size={16} /> : <Copy size={16} />}
                  {copiedKey === active.key ? "কপি!" : "কপি"}
                </button>
              )}
            </div>
            {active.sub && <p className="mt-2 text-xs text-slate-500">শুধুমাত্র {active.sub} অ্যাকাউন্টে পাঠাবেন</p>}
          </div>
          <div className="rounded-xl border border-amber-700/40 bg-amber-950/20 p-5">
            <p className="text-xs uppercase tracking-wider text-amber-500">ধাপে ধাপে নির্দেশনা</p>
            <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-200">{active.steps}</pre>
          </div>
        </div>
      </section>

      {/* ডোনেশন সাবমিশন ফরম */}
      <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="rounded-2xl border border-slate-800 bg-[#12141a] p-6 shadow-xl">
          <h2 className="font-heading text-xl font-bold text-white">অনুদান গ্রহণের তথ্য জানান</h2>
          <p className="mt-1 text-sm text-slate-400">টাকা পাঠানোর পর এই ফরমে তথ্য দিন — কর্তৃপক্ষ যাচাই করে হিসাবে যুক্ত করবেন।</p>
          {sent ? (
            <div className="mt-4 rounded-xl border border-emerald-700 bg-emerald-950/40 p-4 text-center text-emerald-300 font-semibold">
              ✅ ধন্যবাদ! আপনার তথ্য জমা হয়েছে। আল্লাহ আপনার দান কবুল করুন।
            </div>
          ) : (
            <form onSubmit={submitDonation} className="mt-4 space-y-3">
              <input required value={form.donor_name} onChange={(e) => setForm({ ...form, donor_name: e.target.value })}
                placeholder="আপনার নাম *" className={inputCls} />
              <div className="grid grid-cols-2 gap-3">
                <input required type="number" min={1} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  placeholder="টাকার পরিমাণ *" className={inputCls} />
                <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="মোবাইল" className={`${inputCls} font-mono`} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} className={inputCls}>
                  <option value="bikash">বিকাশ</option>
                  <option value="nagad">নগদ</option>
                  <option value="bank">ব্যাংক</option>
                  <option value="cash">ক্যাশ</option>
                </select>
                <input value={form.trx_id} onChange={(e) => setForm({ ...form, trx_id: e.target.value })}
                  placeholder="ট্রানজেকশন আইডি" className={`${inputCls} font-mono`} />
              </div>
              <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} rows={2}
                placeholder="কোনো নোট (ঐচ্ছিক)" className={inputCls} />
              <button type="submit" disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#b81d18] py-3 text-sm font-bold text-white transition hover:bg-[#d42722] disabled:opacity-50">
                <Send size={16} /> {busy ? "জমা হচ্ছে..." : "তথ্য জমা দিন"}
              </button>
            </form>
          )}
        </div>

        {/* আর্থিক KPI */}
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-5 text-white shadow-lg">
              <TrendingUp size={22} className="opacity-80" />
              <p className="mt-2 text-xs font-semibold text-emerald-100">মোট আয়</p>
              <p className="mt-1 font-mono text-2xl font-bold">{bnCurrency(income)}</p>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-rose-600 to-red-800 p-5 text-white shadow-lg">
              <TrendingDown size={22} className="opacity-80" />
              <p className="mt-2 text-xs font-semibold text-rose-100">মোট ব্যয়</p>
              <p className="mt-1 font-mono text-2xl font-bold">{bnCurrency(exp)}</p>
            </div>
            <div className="rounded-2xl border border-amber-700/50 bg-[#12141a] p-5 shadow-lg">
              <Wallet size={22} className="text-amber-400 opacity-80" />
              <p className="mt-2 text-xs font-semibold text-amber-500">বর্তমান ব্যালেন্স</p>
              <p className="mt-1 font-mono text-2xl font-bold text-amber-300">{bnCurrency(income - exp)}</p>
            </div>
          </div>

          {/* স্বচ্ছ হিসাব টেবিল */}
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#12141a] shadow-xl">
            <div className="flex items-center justify-between px-5 py-4">
              <h3 className="flex items-center gap-2 font-heading font-bold text-white">
                <ShieldCheck size={18} className="text-emerald-400" /> সম্পূর্ণ স্বচ্ছ হিসাব
              </h3>
              {isAdmin && (
                <button onClick={() => setAdminOpen(true)}
                  className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-[#12141a] hover:bg-amber-400">
                  <Settings2 size={14} /> অ্যাডমিন প্যানেল
                </button>
              )}
            </div>
            <div className="max-h-96 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-[#0d0f14] text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5 text-left">তারিখ</th>
                    <th className="px-4 py-2.5 text-left">বিবরণ</th>
                    <th className="px-4 py-2.5 text-left">মাধ্যম</th>
                    <th className="px-4 py-2.5 text-right">টাকা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {ledger.length === 0 && (
                    <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500">এখনো কোনো হিসাব নেই।</td></tr>
                  )}
                  {ledger.map((r) => (
                    <tr key={r.id} className={r.type === "expense" ? "bg-rose-950/20" : ""}>
                      <td className="px-4 py-2.5 text-slate-400">{formatDateBn(r.created_at)}</td>
                      <td className="px-4 py-2.5 text-slate-200">
                        {r.type === "expense" ? `ব্যয় — ${r.note || "—"}` : r.donor_name || "গুপ্তদাতা"}
                        {r.trx_id && <span className="ml-1 font-mono text-xs text-slate-500">#{r.trx_id}</span>}
                      </td>
                      <td className="px-4 py-2.5 text-slate-400">{r.method ? METHOD_BN[r.method] ?? r.method : "—"}</td>
                      <td className={`px-4 py-2.5 text-right font-mono font-bold ${r.type === "expense" ? "text-rose-400" : "text-emerald-400"}`}>
                        {r.type === "expense" ? "-" : "+"}{bnCurrency(Number(r.amount))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* অ্যাডমিন মোডাল */}
      <Modal open={adminOpen} onClose={() => setAdminOpen(false)} title="অ্যাডমিন প্যানেল" accent="border-amber-500">
        <div className="grid grid-cols-2 gap-2">
          {(["expense", "settings"] as const).map((t) => (
            <button key={t} onClick={() => setAdminTab(t)}
              className={`rounded-lg py-2 text-sm font-bold transition ${adminTab === t ? "bg-amber-500 text-[#12141a]" : "bg-slate-800 text-slate-300"}`}>
              {t === "expense" ? "ব্যয় যুক্ত করুন" : "পেমেন্ট নম্বর আপডেট"}
            </button>
          ))}
        </div>

        {adminTab === "expense" ? (
          <form onSubmit={addExpense} className="mt-5 space-y-3">
            <input required type="number" min={1} value={expense.amount} onChange={(e) => setExpense({ ...expense, amount: e.target.value })}
              placeholder="টাকার পরিমাণ *" className={inputCls} />
            <textarea required value={expense.note} onChange={(e) => setExpense({ ...expense, note: e.target.value })} rows={3}
              placeholder="ব্যয়ের বিবরণ (যেমন: দুস্থ রোগীর জন্য ডোনার যাতায়াত খরচ) *" className={inputCls} />
            <button type="submit" disabled={busy} className="w-full rounded-lg bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-500 disabled:opacity-50">
              ব্যয় হিসাবে যুক্ত করুন
            </button>
          </form>
        ) : (
          psForm && (
            <form onSubmit={saveSettings} className="mt-5 space-y-3">
              <p className="text-xs font-semibold uppercase text-slate-400 flex items-center gap-1.5"><Phone size={12} /> অভিযোগ হটলাইন</p>
              <input value={psForm.complaint_phone ?? ""} onChange={(e) => setPsForm({ ...psForm, complaint_phone: e.target.value })}
                placeholder="অভিযোগ ফোন নম্বর" className={`${inputCls} font-mono`} />
              <p className="text-xs font-semibold uppercase text-[#E2136E]">বিকাশ</p>
              <div className="grid grid-cols-2 gap-3">
                <input value={psForm.bikash_number ?? ""} onChange={(e) => setPsForm({ ...psForm, bikash_number: e.target.value })}
                  placeholder="নম্বর" className={`${inputCls} font-mono`} />
                <input value={psForm.bikash_type ?? ""} onChange={(e) => setPsForm({ ...psForm, bikash_type: e.target.value })}
                  placeholder="ধরন (পার্সোনাল/এজেন্ট)" className={inputCls} />
              </div>
              <textarea value={psForm.bikash_instructions ?? ""} onChange={(e) => setPsForm({ ...psForm, bikash_instructions: e.target.value })}
                rows={3} placeholder="বিকাশ নির্দেশনা" className={inputCls} />
              <p className="text-xs font-semibold uppercase text-[#F26522]">নগদ</p>
              <div className="grid grid-cols-2 gap-3">
                <input value={psForm.nagad_number ?? ""} onChange={(e) => setPsForm({ ...psForm, nagad_number: e.target.value })}
                  placeholder="নম্বর" className={`${inputCls} font-mono`} />
                <input value={psForm.nagad_type ?? ""} onChange={(e) => setPsForm({ ...psForm, nagad_type: e.target.value })}
                  placeholder="ধরন" className={inputCls} />
              </div>
              <textarea value={psForm.nagad_instructions ?? ""} onChange={(e) => setPsForm({ ...psForm, nagad_instructions: e.target.value })}
                rows={3} placeholder="নগদ নির্দেশনা" className={inputCls} />
              <p className="text-xs font-semibold uppercase text-slate-300 flex items-center gap-1.5"><Landmark size={12} /> ব্যাংক</p>
              <input value={psForm.bank_name ?? ""} onChange={(e) => setPsForm({ ...psForm, bank_name: e.target.value })}
                placeholder="ব্যাংকের নাম" className={inputCls} />
              <input value={psForm.bank_account_name ?? ""} onChange={(e) => setPsForm({ ...psForm, bank_account_name: e.target.value })}
                placeholder="অ্যাকাউন্টের নাম" className={inputCls} />
              <input value={psForm.bank_account_number ?? ""} onChange={(e) => setPsForm({ ...psForm, bank_account_number: e.target.value })}
                placeholder="অ্যাকাউন্ট নম্বর" className={`${inputCls} font-mono`} />
              <input value={psForm.bank_branch ?? ""} onChange={(e) => setPsForm({ ...psForm, bank_branch: e.target.value })}
                placeholder="ব্রাঞ্চ" className={inputCls} />
              <textarea value={psForm.bank_instructions ?? ""} onChange={(e) => setPsForm({ ...psForm, bank_instructions: e.target.value })}
                rows={3} placeholder="ব্যাংক নির্দেশনা" className={inputCls} />
              <button type="submit" disabled={busy} className="w-full rounded-lg bg-amber-500 py-2.5 text-sm font-bold text-[#12141a] hover:bg-amber-400 disabled:opacity-50">
                সংরক্ষণ করুন
              </button>
            </form>
          )
        )}
      </Modal>
    </div>
  );
}
