"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogIn, UserPlus, HeartPulse, AlertCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { THANAS, BLOOD_GROUPS } from "@/lib/constants";
import { inputCls } from "@/components/Modal";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const [cred, setCred] = useState({ email: "", password: "" });
  const [profile, setProfile] = useState({
    name: "", age: "", blood_group: "", thana: "", village: "", house: "", phone: "",
  });

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { if (data.session) router.replace("/dashboard"); });
  }, [router]);

  async function generateUserId(): Promise<string> {
    const { data } = await supabase.from("donors").select("user_id").order("user_id", { ascending: false }).limit(1);
    const last = (data?.[0]?.user_id as string) ?? "MB-1000";
    const n = parseInt(last.split("-")[1], 10) || 1000;
    return `MB-${n + 1}`;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setBusy(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword(cred);
        if (error) throw error;
        router.push("/dashboard");
      } else {
        if (!profile.name || !profile.blood_group || !profile.thana || !profile.phone) {
          throw new Error("নাম, রক্তের গ্রুপ, থানা ও ফোন নম্বর অবশ্যই দিতে হবে।");
        }
        const { data, error } = await supabase.auth.signUp({
          email: cred.email,
          password: cred.password,
          options: { data: { name: profile.name, phone: profile.phone } },
        });
        if (error) throw error;
        if (data.session) {
          const userId = await generateUserId();
          const { error: dbErr } = await supabase.from("donors").insert({
            user_id: userId,
            auth_user_id: data.user!.id,
            name: profile.name,
            age: profile.age ? parseInt(profile.age, 10) : null,
            blood_group: profile.blood_group,
            thana: profile.thana,
            village: profile.village || null,
            house: profile.house || null,
            phone: profile.phone,
          });
          if (dbErr) throw dbErr;
          router.push("/dashboard");
        } else {
          setInfo("নিবন্ধন সফল! ইমেইল কনফার্মেশন চালু থাকলে ইমেইল চেক করে ভেরিফাই করুন, তারপর লগইন করুন।");
          setMode("login");
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-2xl border border-slate-800 bg-[#12141a] shadow-2xl">
        <div className="rounded-t-2xl bg-gradient-to-r from-[#0d0d0f] to-[#3d0c0a] px-6 py-5 text-center">
          <HeartPulse className="mx-auto text-[#e03a34]" size={34} />
          <h1 className="mt-2 font-heading text-2xl font-bold text-white">ডোনার পোর্টাল</h1>
          <p className="mt-1 text-sm text-slate-300">মানবতার বন্ধন ব্লাড সার্কেল সোসাইটি, নওগাঁ</p>
        </div>

        <div className="grid grid-cols-2 border-b border-slate-800">
          {(["login", "signup"] as const).map((m) => (
            <button key={m} onClick={() => { setMode(m); setError(""); }}
              className={`flex items-center justify-center gap-1.5 py-3 text-sm font-bold transition ${
                mode === m ? "bg-[#b81d18] text-white" : "text-slate-400 hover:text-white"
              }`}>
              {m === "login" ? <><LogIn size={15} /> লগইন</> : <><UserPlus size={15} /> নিবন্ধন</>}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-3 px-6 py-6">
          {error && (
            <p className="flex items-start gap-2 rounded-lg border border-red-800 bg-red-950/60 p-3 text-sm text-red-200">
              <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
            </p>
          )}
          {info && <p className="rounded-lg border border-emerald-800 bg-emerald-950/60 p-3 text-sm text-emerald-200">{info}</p>}

          <input required type="email" value={cred.email} onChange={(e) => setCred({ ...cred, email: e.target.value })}
            placeholder="ইমেইল *" className={inputCls} />
          <input required type="password" minLength={6} value={cred.password} onChange={(e) => setCred({ ...cred, password: e.target.value })}
            placeholder="পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *" className={inputCls} />

          {mode === "signup" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <input required value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  placeholder="পূর্ণ নাম *" className={inputCls} />
                <input type="number" min={18} max={70} value={profile.age} onChange={(e) => setProfile({ ...profile, age: e.target.value })}
                  placeholder="বয়স" className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select required value={profile.blood_group} onChange={(e) => setProfile({ ...profile, blood_group: e.target.value })} className={inputCls}>
                  <option value="">রক্তের গ্রুপ *</option>
                  {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
                <select required value={profile.thana} onChange={(e) => setProfile({ ...profile, thana: e.target.value })} className={inputCls}>
                  <option value="">থানা *</option>
                  {THANAS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input value={profile.village} onChange={(e) => setProfile({ ...profile, village: e.target.value })}
                  placeholder="গ্রাম" className={inputCls} />
                <input value={profile.house} onChange={(e) => setProfile({ ...profile, house: e.target.value })}
                  placeholder="বাড়ি" className={inputCls} />
              </div>
              <input required type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                placeholder="মোবাইল নম্বর (01XXXXXXXXX) *" className={`${inputCls} font-mono`} />
            </>
          )}

          <button type="submit" disabled={busy}
            className="w-full rounded-lg bg-[#b81d18] py-3 text-sm font-bold text-white transition hover:bg-[#d42722] disabled:opacity-50">
            {busy ? "অপেক্ষা করুন..." : mode === "login" ? "লগইন করুন" : "নিবন্ধন সম্পন্ন করুন"}
          </button>

          <p className="pt-1 text-center text-xs text-slate-500">
            লগইন করলে আপনি নিজের প্রোফাইল এডিট করতে এবং রক্তদান রেকর্ড করতে পারবেন।
          </p>
        </form>
      </div>
    </div>
  );
}
