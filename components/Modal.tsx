"use client";

import { X } from "lucide-react";

export default function Modal({
  open, onClose, title, children, accent = "border-[#b81d18]",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  accent?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={onClose}>
      <div
        className={`w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border-t-4 ${accent} bg-[#12141a] text-slate-100 shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-800 bg-[#12141a] px-6 py-4">
          <h2 className="font-heading text-lg font-bold">{title}</h2>
          <button onClick={onClose} className="rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-white" aria-label="বন্ধ করুন">
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export const inputCls =
  "w-full rounded-lg border border-slate-700 bg-[#0d0f14] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#b81d18] focus:outline-none transition";
