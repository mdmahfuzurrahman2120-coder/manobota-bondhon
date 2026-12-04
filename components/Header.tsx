"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Megaphone, LogIn, LayoutDashboard, LogOut } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useComplaint } from "./ComplaintContext";
import { CONTACT_EMAIL, FacebookButton, MailButton } from "./SocialLinks";

const NAV = [
  { href: "/", label: "হোম" },
  { href: "/donors", label: "ডোনার লিস্ট" },
  { href: "/donations", label: "ডোনেশন ও হিসাব" },
  { href: "/volunteers", label: "স্বেচ্ছাসেবক" },
  { href: "/gallery", label: "প্রোগ্রাম ও গ্যালারি" },
  { href: "/ai", label: "AI সহায়তা" },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { openComplaint } = useComplaint();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logged, setLogged] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setLogged(!!data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setLogged(!!s));
    return () => sub.subscription.unsubscribe();
  }, []);

  async function logout() {
    await supabase.auth.signOut();
    router.push("/");
  }

  const navLinks = (
    <nav className={`flex ${menuOpen ? "flex-col gap-1 w-full pb-2" : "flex-row items-center gap-0.5"} text-[15px] font-medium`}>
      {NAV.map((n) => (
        <Link key={n.href} href={n.href} onClick={() => setMenuOpen(false)}
          className={`whitespace-nowrap rounded-lg px-3 py-1.5 transition ${
            pathname === n.href ? "bg-[#b81d18] text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
          }`}>
          {n.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <header className="sticky top-0 z-50 border-b-4 border-[#b81d18] bg-[#0d0d0f] shadow-lg shadow-black/40">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-full ring-2 ring-[#b81d18] ring-offset-2 ring-offset-[#0d0d0f]">
            <Image src="/logo.png" alt="লোগো" fill className="object-cover" priority />
          </span>
          <span className="leading-tight">
            <span className="block font-heading text-base sm:text-lg font-bold text-white">
              মানবতার বন্ধন ব্লাড সার্কেল সোসাইটি
            </span>
            <span className="block text-[11px] sm:text-xs tracking-wide text-slate-400">নওগাঁ • স্থাপিত ২০২৪</span>
          </span>
        </Link>

        <div className="ml-auto hidden lg:flex items-center gap-2">
          {navLinks}
          <button onClick={openComplaint}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-amber-500 px-3 py-1.5 text-[15px] font-semibold text-[#12141a] transition hover:bg-amber-400">
            <Megaphone size={15} /> অভিযোগ
          </button>
          {logged ? (
            <span className="flex items-center gap-1">
              <Link href="/dashboard"
                className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-700 px-3 py-1.5 text-[15px] font-semibold text-white transition hover:bg-slate-600">
                <LayoutDashboard size={15} /> ড্যাশবোর্ড
              </Link>
              <button onClick={logout} title="লগআউট"
                className="rounded-lg bg-slate-800 p-2 text-slate-300 transition hover:bg-slate-700 hover:text-white">
                <LogOut size={15} />
              </button>
            </span>
          ) : (
            <Link href="/login"
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#b81d18] px-3 py-1.5 text-[15px] font-semibold text-white transition hover:bg-[#d42722]">
              <LogIn size={15} /> লগইন / নিবন্ধন
            </Link>
          )}
          <span className="ml-1 flex items-center gap-1.5 border-l border-white/10 pl-2">
            <FacebookButton />
            <MailButton />
          </span>
        </div>

        <div className="ml-auto flex items-center gap-2 lg:hidden">
          <button onClick={openComplaint}
            className="rounded-lg bg-amber-500 px-2.5 py-1.5 text-xs font-bold text-[#12141a]">অভিযোগ</button>
          <button onClick={() => setMenuOpen(!menuOpen)} className="rounded-lg p-2 text-slate-200 hover:bg-white/10" aria-label="মেনু">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-white/10 px-4 pt-2 bg-[#0d0d0f]">
          {navLinks}
          <div className="flex gap-2 pb-3">
            {logged ? (
              <>
                <Link href="/dashboard" onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-lg bg-slate-700 px-3 py-2 text-center text-sm font-semibold text-white">ড্যাশবোর্ড</Link>
                <button onClick={logout}
                  className="flex-1 rounded-lg bg-slate-800 px-3 py-2 text-center text-sm font-semibold text-slate-200">লগআউট</button>
              </>
            ) : (
              <Link href="/login" onClick={() => setMenuOpen(false)}
                className="flex-1 rounded-lg bg-[#b81d18] px-3 py-2 text-center text-sm font-semibold text-white">লগইন / নিবন্ধন</Link>
            )}
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/10 py-3">
            <a href={`mailto:${CONTACT_EMAIL}`} className="flex min-w-0 items-center gap-2 text-sm text-slate-300 transition hover:text-white">
              <span className="truncate">{CONTACT_EMAIL}</span>
            </a>
            <span className="flex shrink-0 items-center gap-2">
              <FacebookButton />
              <MailButton />
            </span>
          </div>
        </div>
      )}
    </header>
  );
}
