"use client";

import { useEffect, useState } from "react";
import { Download, Share, PlusSquare, X, Smartphone } from "lucide-react";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const DISMISS_KEY = "install-banner-dismissed";

export default function InstallPrompt() {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [show, setShow] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    // Already installed? Then never show.
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as { standalone?: boolean }).standalone === true;
    if (standalone) return;

    if (localStorage.getItem(DISMISS_KEY)) return;

    const ua = window.navigator.userAgent;
    const ios = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && "ontouchend" in document);
    setIsIos(ios);

    function onBIP(e: Event) {
      e.preventDefault();
      setDeferred(e as BIPEvent);
      setShow(true);
    }
    window.addEventListener("beforeinstallprompt", onBIP);

    // iOS never fires beforeinstallprompt — show the manual guide instead.
    if (ios) {
      const t = setTimeout(() => setShow(true), 2500);
      return () => {
        clearTimeout(t);
        window.removeEventListener("beforeinstallprompt", onBIP);
      };
    }

    return () => window.removeEventListener("beforeinstallprompt", onBIP);
  }, []);

  function dismiss() {
    setShow(false);
    localStorage.setItem(DISMISS_KEY, "1");
  }

  async function install() {
    if (isIos) {
      setGuideOpen(true);
      return;
    }
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    if (outcome === "accepted") dismiss();
  }

  if (!show && !guideOpen) return null;

  return (
    <>
      {/* স্লিম ইনস্টল ব্যানার */}
      {show && (
        <div className="border-b border-amber-800/40 bg-gradient-to-r from-[#2a1206] via-[#3d0c0a] to-[#2a1206]">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2">
            <Smartphone size={17} className="shrink-0 text-amber-400" />
            <p className="flex-1 text-[13px] leading-snug text-amber-50/90">
              মোবাইলে <b className="text-amber-300">মানবতার বন্ধন</b> অ্যাপ হিসেবে ইনস্টল করে রাখুন — জরুরি মুহূর্তে এক ট্যাপে ডোনার খুঁজুন!
            </p>
            <button onClick={install}
              className="flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-[#12141a] transition hover:bg-amber-400">
              <Download size={14} /> অ্যাপ ইনস্টল করুন
            </button>
            <button onClick={dismiss} aria-label="বন্ধ করুন"
              className="shrink-0 rounded-full p-1.5 text-amber-200/60 transition hover:bg-white/10 hover:text-white">
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* iOS নির্দেশনা মোডাল */}
      {guideOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={() => setGuideOpen(false)}>
          <div className="w-full max-w-sm rounded-2xl border-t-4 border-amber-500 bg-[#12141a] text-slate-100 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <h2 className="font-heading text-lg font-bold text-amber-400">iPhone/iPad-এ ইনস্টল করুন</h2>
              <button onClick={() => { setGuideOpen(false); dismiss(); }}
                className="rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-white" aria-label="বন্ধ">
                <X size={18} />
              </button>
            </div>
            <ol className="space-y-4 px-6 py-5 text-sm leading-relaxed text-slate-200">
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-xs font-bold text-amber-400">১</span>
                <span>Safari ব্রাউজারে সাইটটি খুলুন <span className="text-slate-400">(Chrome-এ এই ফিচার কাজ করে না)</span></span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-xs font-bold text-amber-400">২</span>
                <span className="flex items-center gap-1.5 flex-wrap">
                  নিচের <Share size={16} className="text-blue-400" /> <b>Share</b> বাটনে ট্যাপ করুন
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-xs font-bold text-amber-400">৩</span>
                <span className="flex items-center gap-1.5 flex-wrap">
                  স্ক্রল করে <PlusSquare size={16} className="text-blue-400" /> <b>&quot;Add to Home Screen&quot;</b> নির্বাচন করুন
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-xs font-bold text-amber-400">৪</span>
                <span><b>Add</b> চাপুন — হোম স্ক্রিনে অ্যাপ আইকন তৈরি হয়ে যাবে ✅</span>
              </li>
            </ol>
            <div className="px-6 pb-5">
              <button onClick={() => { setGuideOpen(false); dismiss(); }}
                className="w-full rounded-lg bg-amber-500 py-2.5 text-sm font-bold text-[#12141a] transition hover:bg-amber-400">
                বুঝেছি
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
