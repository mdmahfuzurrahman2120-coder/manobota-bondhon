"use client";

import { AlertTriangle, Megaphone } from "lucide-react";
import { useComplaint } from "./ComplaintContext";

export default function WarningBanner() {
  const { openComplaint } = useComplaint();
  return (
    <div className="bg-gradient-to-r from-red-950 via-[#2a0908] to-red-950 border-b border-red-900/60">
      <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center gap-2 px-4 py-2.5 text-center sm:text-left">
        <AlertTriangle size={18} className="shrink-0 text-amber-400" />
        <p className="text-[13px] leading-snug text-red-100">
          <span className="font-bold text-amber-300">জরুরি সতর্কবার্তা:</span>{" "}
          রক্তদানের পূর্বে বা বিনিময়ে কেউ কোনো প্রকার আর্থিক লেনদেন করবেন না। কেউ আর্থিক লেনদেন করলে কর্তৃপক্ষ দায়ী থাকবে না এবং কোনো প্রমাণ পাওয়া গেলে আইনগত ব্যবস্থা নেওয়া হবে।
        </p>
        <button onClick={openComplaint}
          className="shrink-0 flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-[#12141a] transition hover:bg-amber-400">
          <Megaphone size={13} /> অভিযোগ করুন
        </button>
      </div>
    </div>
  );
}
