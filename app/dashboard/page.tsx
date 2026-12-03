"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HeartHandshake, Save, Droplets, CalendarCheck, Award, User, LogIn, Check } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { THANAS, BLOOD_GROUPS, bnNum, formatDateBn, isReady, nextEligibleDate } from "@/lib/constants";
import BloodBadge from "@/components/BloodBadge";
import { inputCls } from "@/components/Modal";
import type { Donor } from "@/components/DonorCard";

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [donor, setDonor] = useState<Donor | null>(null);
  const [edit, setEdit] = useState<Partial<Donor>>({});
  const [saved, setSaved] = useState(false);
  const [donated, setDonated] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) { router.replace("/login"); return; }
      const { data: rows } = await supabase.from("donors").select("*").eq("auth_user_id", data.session.user.id).maybeSingle();
      if (rows) { setDonor(rows as Donor); setEdit(rows as Donor); }
      setLoading(false);
    });
  }, [router]);

  async function markDonated() {
    if (!donor) return;
    setBusy(true);
    const today = new Date().toISOString().slice(0, 10);
    const { error } = await supabase.from("donors").update({
      last_donation_date: today,
      total_donations: (donor.total_donations ?? 0) + 1,
    }).eq("id", donor.id);
    setBusy(false);
    if (!error) {
      setDonor({ ...donor, last_donation_date: today, total_donations: donor.total_donations + 1 });
      setEdit({ ...donor, last_donation_date: today, total_donations: donor.total_donations + 1 });
      setDonated(true);
      setTimeout(() => setDonated(false), 3000);
    }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!donor) return;
    setBusy(true);
    const { data, error } = await supabase.from("donors").update({
      name: edit.name, age: edit.age ? parseInt(String(edit.age), 10) : null,
      blood_group: edit.blood_group, thana: edit.thana, village: edit.village || null,
      house: edit.house || null, phone: edit.phone,
    }).eq("id", donor.id).select().single();
    setBusy(false);
    if (!error && data) { setDonor(data as Donor); setSaved(true); setTimeout(() => setSaved(false), 3000); }
  }

  if (loading) return <div className="py-20 text-center text-slate-500">লোড হচ্ছে...</div>;
  if (!donor) return (
    <div className="py-20 text-center">
      <p className="text-slate-600">আপনার ডোনার প্রোফাইল পাওয়া যায়নি।</p>
    </div>
  );

  const ready = isReady(donor.last_donation_date);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      {/* হেডার কার্ড */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#12141a] shadow-2xl">
        <div className="flex flex-col sm:flex-row items-center gap-5 bg-gradient-to-r from-[#0d0d0f] via-[#251012] to-[#4a0f0b] px-6 py-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/10 ring-2 ring-[#b81d18]">
            <User size={40} className="text-red-200" />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h1 className="font-heading text-2xl font-bold text-white">{donor.name}</h1>
            <p className="mt-1 font-mono text-sm text-slate-300">{donor.user_id}</p>
            <p className="mt-1 text-sm text-slate-400">{donor.thana} থানা{donor.village ? `, ${donor.village}` : ""}</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <BloodBadge group={donor.blood_group} size="lg" />
            <span className={`rounded-full px-3 py-1 text-xs font-bold text-white ${ready ? "bg-emerald-600" : "bg-amber-600"}`}>
              {ready ? "প্রস্তুত" : "অপেক্ষমাণ"}
            </span>
          </div>
        </div>

        {/* ১-ক্লিক রক্তদান বাটন */}
        <div className="border-t border-slate-800 bg-[#0d0f14] px-6 py-5">
          {donated ? (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-950/60 border border-emerald-700 py-4 text-emerald-300 font-bold">
              <Check size={20} /> আপনার রক্তদান রেকর্ড হয়েছে! আল্লাহ আপনার এই মহতী কাজ কবুল করুন।
            </div>
          ) : (
            <button onClick={markDonated} disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#b81d18] to-[#e03a34] py-4 text-lg font-black text-white shadow-lg shadow-red-950/50 transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-50">
              <HeartHandshake size={22} /> {busy ? "রেকর্ড হচ্ছে..." : "আজ রক্তদান করেছি"}
            </button>
          )}
          <p className="mt-2 text-center text-xs text-slate-500">
            আজ সত্যিই রক্ত দিয়ে থাকলে এই বাটনে ক্লিক করুন — আপনার পরবর্তী যোগ্যতার তারিখ স্বয়ংক্রিয়ভাবে হিসাব হবে (+৯০ দিন)।
          </p>
        </div>

        {/* স্ট্যাটস */}
        <div className="grid grid-cols-3 divide-x divide-slate-800 border-t border-slate-800 bg-[#12141a] text-center">
          <div className="px-3 py-4">
            <Award className="mx-auto text-amber-400" size={20} />
            <p className="mt-1.5 font-mono text-2xl font-bold text-white">{bnNum(donor.total_donations)}</p>
            <p className="text-xs text-slate-400">মোট রক্তদান</p>
          </div>
          <div className="px-3 py-4">
            <CalendarCheck className="mx-auto text-slate-400" size={20} />
            <p className="mt-1.5 text-sm font-semibold text-white">{formatDateBn(donor.last_donation_date)}</p>
            <p className="text-xs text-slate-400">সর্বশেষ রক্তদান</p>
          </div>
          <div className="px-3 py-4">
            <Droplets className={`mx-auto ${ready ? "text-emerald-400" : "text-amber-400"}`} size={20} />
            <p className="mt-1.5 text-sm font-semibold text-white">{formatDateBn(nextEligibleDate(donor.last_donation_date))}</p>
            <p className="text-xs text-slate-400">পরবর্তী যোগ্যতা</p>
          </div>
        </div>
      </div>

      {/* প্রোফাইল এডিট */}
      <form onSubmit={saveProfile} className="mt-8 rounded-2xl border border-slate-800 bg-[#12141a] p-6 shadow-xl">
        <h2 className="font-heading text-xl font-bold text-white">প্রোফাইল এডিট করুন</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm text-slate-300">নাম
            <input value={edit.name ?? ""} onChange={(e) => setEdit({ ...edit, name: e.target.value })} className={`${inputCls} mt-1`} /></label>
          <label className="text-sm text-slate-300">বয়স
            <input type="number" min={18} max={70} value={edit.age ?? ""} onChange={(e) => setEdit({ ...edit, age: parseInt(e.target.value, 10) || null })} className={`${inputCls} mt-1`} /></label>
          <label className="text-sm text-slate-300">রক্তের গ্রুপ
            <select value={edit.blood_group ?? ""} onChange={(e) => setEdit({ ...edit, blood_group: e.target.value })} className={`${inputCls} mt-1`}>
              {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select></label>
          <label className="text-sm text-slate-300">থানা
            <select value={edit.thana ?? ""} onChange={(e) => setEdit({ ...edit, thana: e.target.value })} className={`${inputCls} mt-1`}>
              {THANAS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select></label>
          <label className="text-sm text-slate-300">গ্রাম
            <input value={edit.village ?? ""} onChange={(e) => setEdit({ ...edit, village: e.target.value })} className={`${inputCls} mt-1`} /></label>
          <label className="text-sm text-slate-300">বাড়ি
            <input value={edit.house ?? ""} onChange={(e) => setEdit({ ...edit, house: e.target.value })} className={`${inputCls} mt-1`} /></label>
          <label className="text-sm text-slate-300">মোবাইল নম্বর
            <input type="tel" value={edit.phone ?? ""} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} className={`${inputCls} mt-1 font-mono`} /></label>
        </div>
        <button type="submit" disabled={busy}
          className="mt-5 flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500 disabled:opacity-50">
          {saved ? <Check size={16} /> : <Save size={16} />} {saved ? "সংরক্ষিত হয়েছে!" : busy ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
        </button>
      </form>
    </div>
  );
}
