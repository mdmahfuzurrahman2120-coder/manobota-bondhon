"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, Droplets } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { THANAS, BLOOD_GROUPS, bnNum } from "@/lib/constants";
import DonorCard, { type Donor } from "@/components/DonorCard";

export default function DonorsPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-slate-500">লোড হচ্ছে...</div>}>
      <DonorsContent />
    </Suspense>
  );
}

function DonorsContent() {
  const params = useSearchParams();
  const [blood, setBlood] = useState(params.get("blood") ?? "");
  const [thana, setThana] = useState(params.get("thana") ?? "");
  const [avail, setAvail] = useState(""); // "" | "ready" | "waiting"
  const [q, setQ] = useState("");
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    let query = supabase.from("donors").select("*").order("created_at", { ascending: false });
    if (blood) query = query.eq("blood_group", blood);
    if (thana) query = query.eq("thana", thana);
    if (q) query = query.or(`name.ilike.%${q}%,village.ilike.%${q}%,user_id.ilike.%${q}%`);
    const { data } = await query.limit(200);
    let rows = (data as Donor[]) ?? [];
    if (avail) {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 90);
      rows = rows.filter((d) => {
        if (!d.last_donation_date) return avail === "ready";
        return (new Date(d.last_donation_date) <= cutoff) === (avail === "ready");
      });
    }
    setDonors(rows);
    setLoading(false);
  }, [blood, thana, avail, q]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="flex items-center gap-2">
        <Droplets className="text-[#b81d18]" size={26} />
        <h1 className="font-heading text-3xl font-black text-slate-900">ডোনার লিস্ট</h1>
      </div>
      <p className="mt-2 text-slate-600">
        মোট <b className="font-mono text-[#b81d18]">{bnNum(donors.length)}</b> জন ডোনার পাওয়া গেছে — রক্তদানের পূর্বে কোনো আর্থিক লেনদেন করবেন না।
      </p>

      {/* ফিল্টার বার */}
      <div className="mt-6 rounded-2xl border border-slate-800 bg-[#12141a] p-5 shadow-xl">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-300">
          <SlidersHorizontal size={16} /> ফিল্টার
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select value={blood} onChange={(e) => setBlood(e.target.value)}
            className="rounded-lg border border-slate-700 bg-[#0d0f14] px-3 py-2.5 text-sm text-white focus:border-[#b81d18] focus:outline-none">
            <option value="">রক্তের গ্রুপ — সব</option>
            {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <select value={thana} onChange={(e) => setThana(e.target.value)}
            className="rounded-lg border border-slate-700 bg-[#0d0f14] px-3 py-2.5 text-sm text-white focus:border-[#b81d18] focus:outline-none">
            <option value="">থানা — সব ১১টি</option>
            {THANAS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <select value={avail} onChange={(e) => setAvail(e.target.value)}
            className="rounded-lg border border-slate-700 bg-[#0d0f14] px-3 py-2.5 text-sm text-white focus:border-[#b81d18] focus:outline-none">
            <option value="">সব ডোনার</option>
            <option value="ready">প্রস্তুত (Ready)</option>
            <option value="waiting">অপেক্ষমাণ (৯০ দিন)</option>
          </select>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="নাম / গ্রাম / ইউজার আইডি"
              className="w-full rounded-lg border border-slate-700 bg-[#0d0f14] py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-[#b81d18] focus:outline-none" />
          </div>
        </div>
      </div>

      {/* ডোনার গ্রিড */}
      {loading ? (
        <div className="mt-10 text-center text-slate-500">লোড হচ্ছে...</div>
      ) : donors.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-400 bg-white/50 p-12 text-center text-slate-500">
          কোনো ডোনার পাওয়া যায়নি। ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {donors.map((d) => <DonorCard key={d.id} donor={d} />)}
        </div>
      )}
    </div>
  );
}
