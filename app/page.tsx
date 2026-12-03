"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Users, Droplets, Wallet, Building2, Search, ArrowRight, Camera, ReceiptText, HeartHandshake } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { THANAS, THANA_GRADIENTS, BLOOD_GROUPS, bnNum, bnCurrency, isReady } from "@/lib/constants";
import DonorCard, { type Donor } from "@/components/DonorCard";

type LedgerRow = { type: string; amount: number };

export default function HomePage() {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [balance, setBalance] = useState<number | null>(null);
  const [quick, setQuick] = useState({ blood: "", thana: "", q: "" });
  const [results, setResults] = useState<Donor[] | null>(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    supabase.from("donors").select("*").order("created_at", { ascending: false }).then(({ data }) => setDonors((data as Donor[]) ?? []));
    supabase.from("ledger").select("type,amount").then(({ data }) => {
      const rows = (data as LedgerRow[]) ?? [];
      setBalance(rows.reduce((s, r) => s + (r.type === "income" ? Number(r.amount) : -Number(r.amount)), 0));
    });
  }, []);

  async function quickSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearching(true);
    let q = supabase.from("donors").select("*").limit(6);
    if (quick.blood) q = q.eq("blood_group", quick.blood);
    if (quick.thana) q = q.eq("thana", quick.thana);
    if (quick.q) q = q.or(`name.ilike.%${quick.q}%,village.ilike.%${quick.q}%,user_id.ilike.%${quick.q}%`);
    const { data } = await q;
    setResults((data as Donor[]) ?? []);
    setSearching(false);
  }

  const readyCount = useMemo(() => donors.filter((d) => isReady(d.last_donation_date)).length, [donors]);
  const perThana = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of THANAS) m.set(t, 0);
    for (const d of donors) if (m.has(d.thana)) m.set(d.thana, (m.get(d.thana) ?? 0) + 1);
    return m;
  }, [donors]);

  const kpis = [
    { label: "মোট ডোনার", value: bnNum(donors.length), sub: "জেলা জুড়ে নিবন্ধিত", icon: Users,
      bg: "bg-gradient-to-br from-blue-950 to-indigo-900", border: "border-blue-500/40", text: "text-blue-300" },
    { label: "প্রস্তুত ডোনার", value: bnNum(readyCount), sub: "এখনই রক্ত দিতে সক্ষম", icon: Droplets,
      bg: "bg-gradient-to-br from-emerald-950 to-teal-900", border: "border-emerald-500/40", text: "text-emerald-300" },
    { label: "বর্তমান ফান্ড ব্যালেন্স", value: balance === null ? "..." : bnCurrency(balance), sub: "সম্পূর্ণ স্বচ্ছ হিসাব", icon: Wallet,
      bg: "bg-gradient-to-br from-amber-900 to-yellow-900", border: "border-amber-500/40", text: "text-amber-300" },
    { label: "থানা কভারেজ", value: bnNum(11), sub: "নওগাঁ জেলার ১১টি থানা", icon: Building2,
      bg: "bg-gradient-to-br from-rose-950 to-red-900", border: "border-rose-500/40", text: "text-rose-300" },
  ];

  return (
    <div>
      {/* ---------- HERO ---------- */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#09090b] via-[#220707] to-[#8c130f]">
        <div className="absolute inset-0 dot-grid opacity-70" aria-hidden />
        <div className="absolute inset-0 bg-[radial-gradient(600px_300px_at_80%_20%,rgba(184,29,24,0.35),transparent_70%)]" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:py-24 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-950/50 px-4 py-1.5 text-xs font-semibold text-red-200">
              <HeartHandshake size={14} /> একটি রক্তে স্বেচ্ছাসেবী সংগঠন • সম্পূর্ণ অরাজনৈতিক
            </p>
            <h1 className="mt-5 font-heading text-4xl font-black leading-tight text-white sm:text-5xl lg:text-6xl">
              মানবতার বন্ধন <span className="block bg-gradient-to-r from-amber-300 via-red-300 to-rose-400 bg-clip-text text-transparent">ব্লাড সার্কেল সোসাইটি</span>
            </h1>
            <p className="mt-3 font-heading text-lg text-red-200/90">নওগাঁ • স্থাপিত ২০২৪</p>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200/90 sm:text-lg">
              নওগাঁ জেলার ১১টি থানার নিবন্ধিত স্বেচ্ছাসেবী রক্তদাতাদের নেটওয়ার্ক। মুহূর্তেই প্রয়োজনীয় রক্তের গ্রুপের ডোনার খুঁজে নিন — সম্পূর্ণ ফ্রি, সম্পূর্ণ স্বচ্ছ।
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/donors"
                className="flex items-center gap-2 rounded-xl bg-[#b81d18] px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-red-950/50 transition hover:bg-[#d42722] hover:-translate-y-0.5">
                <Search size={18} /> ডোনার খুঁজুন
              </Link>
              <Link href="/login"
                className="flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-base font-bold text-white backdrop-blur transition hover:bg-white/20">
                ডোনার হিসেবে নিবন্ধন করুন <ArrowRight size={18} />
              </Link>
              <Link href="/donations"
                className="flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3.5 text-base font-bold text-[#12141a] shadow-lg transition hover:bg-amber-400 hover:-translate-y-0.5">
                অনুদান দিন
              </Link>
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="relative mx-auto h-72 w-72 rounded-3xl border-4 border-red-500/40 bg-black/40 p-3 shadow-2xl shadow-black/60 ring-1 ring-white/10">
              <div className="relative h-full w-full overflow-hidden rounded-2xl ring-2 ring-[#b81d18]/60">
                <Image src="/logo.png" alt="মানবতার বন্ধন লোগো" fill className="object-cover" priority />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- KPI CARDS ---------- */}
      <section className="mx-auto -mt-8 relative z-10 max-w-7xl px-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.label} className={`rounded-2xl border ${k.border} ${k.bg} p-5 text-white shadow-xl shadow-slate-900/20`}>
              <div className="flex items-center justify-between">
                <p className={`text-sm font-semibold ${k.text}`}>{k.label}</p>
                <k.icon size={26} className={`${k.text} opacity-80`} />
              </div>
              <p className="mt-3 font-mono text-3xl font-bold">{k.value}</p>
              <p className="mt-1 text-xs text-slate-300/80">{k.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- QUICK SEARCH ---------- */}
      <section className="mx-auto mt-12 max-w-7xl px-4">
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#12141a] shadow-2xl">
          <div className="border-t-4 border-[#b81d18] px-6 py-5">
            <div className="flex items-center gap-2">
              <Droplets className="text-[#e03a34]" size={22} />
              <h2 className="font-heading text-xl font-bold text-white">দ্রুত ডোনার সার্চ</h2>
            </div>
            <p className="mt-1 text-sm text-slate-400">রক্তের গ্রুপ, থানা বা নাম দিয়ে সাথে সাথে প্রস্তুত ডোনার খুঁজে নিন।</p>
            <form onSubmit={quickSearch} className="mt-4 grid gap-3 sm:grid-cols-4">
              <select value={quick.blood} onChange={(e) => setQuick({ ...quick, blood: e.target.value })}
                className="rounded-lg border border-slate-700 bg-[#0d0f14] px-3 py-2.5 text-sm text-white focus:border-[#b81d18] focus:outline-none">
                <option value="">রক্তের গ্রুপ (সব)</option>
                {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
              <select value={quick.thana} onChange={(e) => setQuick({ ...quick, thana: e.target.value })}
                className="rounded-lg border border-slate-700 bg-[#0d0f14] px-3 py-2.5 text-sm text-white focus:border-[#b81d18] focus:outline-none">
                <option value="">থানা (সব)</option>
                {THANAS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <input value={quick.q} onChange={(e) => setQuick({ ...quick, q: e.target.value })}
                placeholder="নাম / গ্রাম / ইউজার আইডি (MB-...)"
                className="rounded-lg border border-slate-700 bg-[#0d0f14] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#b81d18] focus:outline-none" />
              <button type="submit" disabled={searching}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#b81d18] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#d42722] disabled:opacity-50">
                <Search size={16} /> {searching ? "খোঁজা হচ্ছে..." : "খুঁজুন"}
              </button>
            </form>

            {results !== null && (
              <div className="mt-5">
                {results.length === 0 ? (
                  <p className="rounded-lg border border-slate-700 bg-[#0d0f14] p-4 text-sm text-slate-400">
                    কোনো ডোনার পাওয়া যায়নি। ভিন্ন ফিল্টার দিয়ে চেষ্টা করুন।
                  </p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {results.map((d) => <DonorCard key={d.id} donor={d} />)}
                  </div>
                )}
                <Link href="/donors" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-red-400 hover:text-red-300">
                  সব ডোনার দেখুন <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ---------- 11 THANAS GRID ---------- */}
      <section className="mx-auto mt-12 max-w-7xl px-4">
        <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f172a] to-[#1e1b2e] p-6 shadow-2xl">
          <div className="flex items-center gap-2">
            <Building2 className="text-indigo-300" size={22} />
            <h2 className="font-heading text-xl font-bold text-white">নওগাঁর ১১টি থানায় আমাদের নেটওয়ার্ক</h2>
          </div>
          <p className="mt-1 text-sm text-slate-400">প্রতিটি থানায় আমাদের নিবন্ধিত ডোনার — ক্লিক করে থানাভিত্তিক তালিকা দেখুন।</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {THANAS.map((t, i) => (
              <Link key={t} href={`/donors?thana=${encodeURIComponent(t)}`}
                className={`group relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br ${THANA_GRADIENTS[i]} p-4 transition hover:-translate-y-1 hover:border-white/25 hover:shadow-xl`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading text-base font-bold text-white drop-shadow">{t}</span>
                  <span className="rounded-full bg-black/40 px-2.5 py-1 font-mono text-xs font-bold text-white ring-1 ring-white/20">
                    {bnNum(perThana.get(t) ?? 0)} জন
                  </span>
                </div>
                <p className="mt-2 text-xs text-white/60 group-hover:text-white/80">ডোনার তালিকা দেখুন →</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- BOTTOM PREVIEW ROW ---------- */}
      <section className="mx-auto mt-12 grid max-w-7xl gap-5 px-4 lg:grid-cols-2">
        <Link href="/gallery" className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1e1b4b] to-[#312e81] p-7 shadow-xl transition hover:-translate-y-1 hover:shadow-2xl">
          <Camera size={30} className="text-indigo-300" />
          <h3 className="mt-4 font-heading text-2xl font-bold text-white">প্রোগ্রাম ফটো প্রিভিউ</h3>
          <p className="mt-2 text-sm leading-relaxed text-indigo-200/85">
            আমাদের বিভিন্ন রক্তদান কর্মসূচি, সচেতনতা র‍্যালি ও স্বেচ্ছাসেবক মিটিংয়ের ছবির সংগ্রহ দেখুন।
          </p>
          <span className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white transition group-hover:bg-white/20">
            গ্যালারি দেখুন <ArrowRight size={15} />
          </span>
        </Link>

        <Link href="/donations" className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#064e3b] to-[#0f172a] p-7 shadow-xl transition hover:-translate-y-1 hover:shadow-2xl">
          <ReceiptText size={30} className="text-emerald-300" />
          <h3 className="mt-4 font-heading text-2xl font-bold text-white">আর্থিক স্বচ্ছতা প্রিভিউ</h3>
          <p className="mt-2 text-sm leading-relaxed text-emerald-100/85">
            প্রতিটি আয় ও ব্যয়ের হিসাব প্রকাশ্য। বর্তমান ব্যালেন্স:{" "}
            <span className="font-mono font-bold text-amber-300">{balance === null ? "..." : bnCurrency(balance)}</span>
          </p>
          <span className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white transition group-hover:bg-white/20">
            সম্পূর্ণ হিসাব দেখুন <ArrowRight size={15} />
          </span>
        </Link>
      </section>
    </div>
  );
}
