"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, User, AlertTriangle } from "lucide-react";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "এখন কোন গ্রুপের কয়টি ডোনার প্রস্তুত আছে?",
  "নওগাঁ সদর থানায় O+ ডোনার আছে কি?",
  "ফান্ডের বর্তমান ব্যালেন্স কত?",
  "রক্তদানের আগে কী কী সতর্কতা মানা উচিত?",
];

export default function AiPage() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "আসসালামু আলাইকুম! 👋 আমি মানবতার বন্ধন AI সহায়ক। ডোনার খোঁজা, ফান্ডের হিসাব, রক্তদানের নিয়ম-কানুন বা সংগঠন সম্পর্কে যেকোনো প্রশ্ন বাংলায় করুন।",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  async function send(text: string) {
    const msg = text.trim();
    if (!msg || busy) return;
    const history = [...messages, { role: "user" as const, content: msg }];
    setMessages(history);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, history: history.slice(0, -1) }),
      });
      const data = await res.json();
      setMessages([...history, { role: "assistant", content: data.reply ?? data.error ?? "দুঃখিত, উত্তর পাওয়া যায়নি।" }]);
    } catch {
      setMessages([...history, { role: "assistant", content: "নেটওয়ার্ক সমস্যার কারণে উত্তর আসেনি। আবার চেষ্টা করুন।" }]);
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#b81d18] to-[#3d0c0a] shadow-lg">
          <Bot size={26} className="text-white" />
        </div>
        <div>
          <h1 className="font-heading text-3xl font-black text-slate-900">AI সহায়তা</h1>
          <p className="text-sm text-slate-600">লাইভ ডোনার ডেটা ও ফান্ড হিসাব দিয়ে প্রশিক্ষিত সহকারী</p>
        </div>
      </div>

      {/* চ্যাট বক্স */}
      <div className="mt-6 flex h-[65vh] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#12141a] shadow-2xl">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                m.role === "user" ? "bg-blue-600" : "bg-gradient-to-br from-[#b81d18] to-[#e03a34]"
              }`}>
                {m.role === "user" ? <User size={17} className="text-white" /> : <Bot size={17} className="text-white" />}
              </div>
              <div className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                m.role === "user"
                  ? "rounded-tr-sm bg-blue-600 text-white"
                  : "rounded-tl-sm bg-[#0d0f14] text-slate-200 border border-slate-800"
              }`}>
                {m.content}
              </div>
            </div>
          ))}
          {busy && (
            <div className="flex gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#b81d18] to-[#e03a34]">
                <Bot size={17} className="text-white" />
              </div>
              <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-slate-800 bg-[#0d0f14] px-4 py-3.5">
                <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:0ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:300ms]" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* সাজেশন চিপস */}
        {messages.length <= 1 && (
          <div className="flex flex-wrap gap-2 border-t border-slate-800 px-5 py-3">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)}
                className="flex items-center gap-1.5 rounded-full border border-slate-700 bg-[#0d0f14] px-3 py-1.5 text-xs text-slate-300 transition hover:border-[#b81d18] hover:text-white">
                <Sparkles size={12} className="text-amber-400" /> {s}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-slate-800 bg-[#0d0f14] p-4">
          <input value={input} onChange={(e) => setInput(e.target.value)} disabled={busy}
            placeholder="আপনার প্রশ্ন বাংলায় লিখুন..."
            className="flex-1 rounded-xl border border-slate-700 bg-[#12141a] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#b81d18] focus:outline-none" />
          <button type="submit" disabled={busy || !input.trim()}
            className="flex items-center gap-1.5 rounded-xl bg-[#b81d18] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#d42722] disabled:opacity-50">
            <Send size={16} /> পাঠান
          </button>
        </form>
      </div>

      <p className="mt-4 flex items-start gap-2 rounded-xl border border-amber-700/40 bg-amber-950/20 p-3 text-xs leading-relaxed text-amber-200/90">
        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
        AI সহায়ক লাইভ ডেটা থেকে উত্তর দেয়, তবু জরুরি প্রয়োজনে সরাসরি ডোনারের ফোন নম্বরে যোগাযোগ করুন। রক্তদানে কোনো আর্থিক লেনদেন নয়।
      </p>
    </div>
  );
}
