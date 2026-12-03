"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { X, Phone, MessageSquareText, Copy, Check, Send } from "lucide-react";
import { bnNum } from "@/lib/constants";

type Ctx = { openComplaint: () => void };
const ComplaintCtx = createContext<Ctx>({ openComplaint: () => {} });
export const useComplaint = () => useContext(ComplaintCtx);

type Settings = { complaint_phone: string | null };

export function ComplaintProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const openComplaint = useCallback(() => setOpen(true), []);

  useEffect(() => {
    if (open && phone === null) {
      supabase.from("payment_settings").select("complaint_phone").eq("id", 1).single()
        .then(({ data }: { data: Settings | null }) => setPhone(data?.complaint_phone ?? "—"));
    }
  }, [open, phone]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    const { error } = await supabase.from("complaints").insert({
      name: form.name || null,
      phone: form.phone || null,
      subject: form.subject || null,
      message: form.message,
    });
    setSending(false);
    if (!error) {
      setSent(true);
      setForm({ name: "", phone: "", subject: "", message: "" });
    }
  }

  function copy() {
    if (!phone) return;
    navigator.clipboard.writeText(phone);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <ComplaintCtx.Provider value={{ openComplaint }}>
      {children}
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={() => setOpen(false)}>
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border-t-4 border-amber-500 bg-[#12141a] text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
              <h2 className="font-heading text-xl font-bold text-amber-400">অভিযোগ করুন</h2>
              <button onClick={() => setOpen(false)} className="rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-white" aria-label="বন্ধ করুন">
                <X size={20} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-5">
              <p className="text-sm text-slate-300 leading-relaxed">
                কোনো ডোনার বা সদস্যের বিরুদ্ধে অভিযোগ থাকলে, অথবা রক্তদানের নামে আর্থিক প্রতারণার তথ্য জানা গেলে নিচের যেকোনো মাধ্যমে দ্রুত জানান।
              </p>

              <div className="rounded-xl border border-amber-600/40 bg-amber-950/30 p-4">
                <p className="text-xs uppercase tracking-wide text-amber-500/80 mb-2">অভিযোগ হটলাইন</p>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xl font-bold text-amber-300">{phone ? bnNum(phone) : "লোড হচ্ছে..."}</span>
                  <div className="flex gap-2">
                    <a href={`tel:${phone ?? ""}`} className="flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-2 text-sm font-semibold text-white transition" title="কল করুন">
                      <Phone size={16} /> কল
                    </a>
                    <a href={`sms:${phone ?? ""}`} className="flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 px-3 py-2 text-sm font-semibold text-white transition" title="SMS পাঠান">
                      <MessageSquareText size={16} /> SMS
                    </a>
                    <button onClick={copy} className="flex items-center gap-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 px-3 py-2 text-sm font-semibold text-white transition" title="কপি করুন">
                      {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />} {copied ? "কপি হয়েছে" : "কপি"}
                    </button>
                  </div>
                </div>
              </div>

              {sent ? (
                <div className="rounded-xl border border-emerald-600/50 bg-emerald-950/40 p-5 text-center">
                  <p className="text-lg font-semibold text-emerald-400">✅ আপনার অভিযোগ জমা হয়েছে</p>
                  <p className="mt-1 text-sm text-slate-300">ধন্যবাদ! কর্তৃপক্ষ দ্রুত ব্যবস্থা গ্রহণ করবে ইনশাআল্লাহ।</p>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-3">
                  <p className="text-sm font-semibold text-slate-200">অথবা অনলাইনে অভিযোগ লিখুন:</p>
                  <input required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="আপনার অভিযোগের বিস্তারিত বিবরণ লিখুন *"
                    className="w-full rounded-lg border border-slate-700 bg-[#0d0f14] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none" />
                  <div className="grid grid-cols-2 gap-3">
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="আপনার নাম"
                      className="rounded-lg border border-slate-700 bg-[#0d0f14] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none" />
                    <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="মোবাইল নম্বর"
                      className="rounded-lg border border-slate-700 bg-[#0d0f14] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none" />
                  </div>
                  <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="বিষয় (যেমন: আর্থিক প্রতারণা)"
                    className="w-full rounded-lg border border-slate-700 bg-[#0d0f14] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none" />
                  <button type="submit" disabled={sending}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 px-4 py-2.5 text-sm font-bold text-[#12141a] transition disabled:opacity-50">
                    <Send size={16} /> {sending ? "পাঠানো হচ্ছে..." : "অভিযোগ জমা দিন"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </ComplaintCtx.Provider>
  );
}
