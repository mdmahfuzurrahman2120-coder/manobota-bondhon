"use client";

import { useCallback, useEffect, useState } from "react";
import { HandHeart, Users, Plus, Phone, Copy, Check, Info } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { THANAS, bnNum, formatDateBn } from "@/lib/constants";
import Modal, { inputCls } from "@/components/Modal";

type Volunteer = {
  id: string; name: string; phone: string; thana: string;
  village: string | null; age: number | null; occupation: string | null;
  motivation: string | null; created_at: string;
};

export default function VolunteersPage() {
  const [vols, setVols] = useState<Volunteer[]>([]);
  const [thana, setThana] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", thana: "", village: "", age: "", occupation: "", motivation: "" });
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copiedId, setCopiedId] = useState("");

  const load = useCallback(async () => {
    let q = supabase.from("volunteers").select("*").order("created_at", { ascending: false });
    if (thana) q = q.eq("thana", thana);
    const { data } = await q;
    setVols((data as Volunteer[]) ?? []);
  }, [thana]);

  useEffect(() => { load(); }, [load]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.from("volunteers").insert({
      name: form.name, phone: form.phone, thana: form.thana,
      village: form.village || null,
      age: form.age ? parseInt(form.age, 10) : null,
      occupation: form.occupation || null,
      motivation: form.motivation || null,
    });
    setBusy(false);
    if (!error) {
      setDone(true);
      setForm({ name: "", phone: "", thana: "", village: "", age: "", occupation: "", motivation: "" });
      load();
      setTimeout(() => { setDone(false); setModalOpen(false); }, 2500);
    }
  }

  function copyPhone(v: Volunteer) {
    navigator.clipboard.writeText(v.phone);
    setCopiedId(v.id);
    setTimeout(() => setCopiedId(""), 1500);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div>
          <div className="flex items-center gap-2">
            <HandHeart className="text-[#b81d18]" size={26} />
            <h1 className="font-heading text-3xl font-black text-slate-900">স্বেচ্ছাসেবক তালিকা</h1>
          </div>
          <p className="mt-2 max-w-3xl text-slate-600">ভবিষ্যৎ কমিটি গঠনের ভিত্তি — আমাদের নিবন্ধিত স্বেচ্ছাসেবকগণ।</p>
        </div>
        <button onClick={() => setModalOpen(true)}
          className="sm:ml-auto flex items-center justify-center gap-1.5 rounded-xl bg-[#b81d18] px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#d42722]">
          <Plus size={17} /> স্বেচ্ছাসেবক নিবন্ধন
        </button>
      </div>

      {/* নোটিশ কার্ড */}
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-indigo-300 bg-gradient-to-br from-[#1e1b4b] to-[#312e81] p-5 text-white shadow-lg">
        <Info size={22} className="mt-0.5 shrink-0 text-indigo-300" />
        <div className="text-sm leading-relaxed">
          <p className="font-bold text-indigo-100">বর্তমানে কোনো কমিটি নেই</p>
          <p className="mt-1 text-indigo-200/90">
            আমাদের সংগঠন একটি প্রাথমিক পর্যায়ের স্বেচ্ছাসেবী নেটওয়ার্ক — বর্তমানে কোনো আনুষ্ঠানিক কমিটি গঠিত হয়নি।
            ভবিষ্যতে অনুষ্ঠেয় <b className="text-white">কমিটি নির্বাচনের প্রার্থীরা কেবল এই নিবন্ধিত স্বেচ্ছাসেবক তালিকা থেকেই</b> বাছাই করা হবে।
            তাই আপনি সংগঠনে অংশ নিতে চাইলে আজই নিবন্ধন করুন।
          </p>
        </div>
      </div>

      {/* থানা ফিল্টার */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Users size={18} className="text-slate-500" />
        <span className="text-sm font-semibold text-slate-600">থানা:</span>
        <button onClick={() => setThana("")}
          className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${thana === "" ? "bg-[#b81d18] text-white" : "bg-white text-slate-600 hover:bg-slate-200 border border-slate-300"}`}>
          সব ({bnNum(vols.length)})
        </button>
        {THANAS.map((t) => (
          <button key={t} onClick={() => setThana(t)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${thana === t ? "bg-[#b81d18] text-white" : "bg-white text-slate-600 hover:bg-slate-200 border border-slate-300"}`}>
            {t}
          </button>
        ))}
      </div>

      {/* ভলান্টিয়ার কার্ড */}
      {vols.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-400 bg-white/50 p-12 text-center text-slate-500">
          এই থানায় এখনো কোনো স্বেচ্ছাসেবক নিবন্ধিত হননি। আপনিই প্রথম হতে পারেন!
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {vols.map((v) => (
            <div key={v.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-lg">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-800 font-heading text-lg font-bold text-white">
                  {v.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-heading font-bold text-slate-900">{v.name}</h3>
                  <p className="font-mono text-xs text-slate-500">{bnNum(v.phone)}</p>
                </div>
              </div>
              <div className="mt-3 space-y-1 text-sm text-slate-600">
                <p>📍 {v.thana} থানা{v.village ? `, ${v.village}` : ""}</p>
                {v.age && <p>🎂 বয়: {bnNum(v.age)} বছর</p>}
                {v.occupation && <p>💼 {v.occupation}</p>}
                {v.motivation && <p className="rounded-lg bg-slate-50 p-2 text-xs italic text-slate-500">“{v.motivation}”</p>}
              </div>
              <div className="mt-3 flex gap-2">
                <a href={`tel:${v.phone}`}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500">
                  <Phone size={13} /> কল
                </a>
                <button onClick={() => copyPhone(v)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-200 py-2 text-xs font-bold text-slate-700 hover:bg-slate-300">
                  {copiedId === v.id ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                  {copiedId === v.id ? "কপি!" : "নম্বর কপি"}
                </button>
              </div>
              <p className="mt-2 text-center text-[11px] text-slate-400">যোগ দিয়েছেন: {formatDateBn(v.created_at)}</p>
            </div>
          ))}
        </div>
      )}

      {/* নিবন্ধন মোডাল */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="স্বেচ্ছাসেবক নিবন্ধন ফরম" accent="border-indigo-500">
        {done ? (
          <div className="rounded-xl border border-emerald-700 bg-emerald-950/40 p-6 text-center text-emerald-300 font-bold">
            ✅ স্বাগতম টিমে! আপনার নিবন্ধন সম্পন্ন হয়েছে।
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="পূর্ণ নাম *" className={inputCls} />
            <div className="grid grid-cols-2 gap-3">
              <input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="মোবাইল নম্বর *" className={`${inputCls} font-mono`} />
              <input type="number" min={16} max={80} value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })}
                placeholder="বয়স" className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select required value={form.thana} onChange={(e) => setForm({ ...form, thana: e.target.value })} className={inputCls}>
                <option value="">থানা *</option>
                {THANAS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <input value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })}
                placeholder="গ্রাম" className={inputCls} />
            </div>
            <input value={form.occupation} onChange={(e) => setForm({ ...form, occupation: e.target.value })}
              placeholder="পেশা (যেমন: ছাত্র, শিক্ষক)" className={inputCls} />
            <textarea value={form.motivation} onChange={(e) => setForm({ ...form, motivation: e.target.value })} rows={3}
              placeholder="কেন স্বেচ্ছাসেবক হতে চান? (ঐচ্ছিক)" className={inputCls} />
            <button type="submit" disabled={busy}
              className="w-full rounded-lg bg-indigo-600 py-3 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:opacity-50">
              {busy ? "জমা হচ্ছে..." : "নিবন্ধন সম্পন্ন করুন"}
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
}
