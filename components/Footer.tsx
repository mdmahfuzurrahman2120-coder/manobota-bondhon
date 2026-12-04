import Image from "next/image";
import Link from "next/link";
import { CONTACT_EMAIL, FACEBOOK_URL, FacebookIcon, MailIcon } from "./SocialLinks";

export default function Footer() {
  return (
    <footer className="mt-16 bg-[#0d0d0f] border-t-4 border-[#b81d18] text-slate-400">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-start gap-3">
          <span className="relative block h-14 w-14 shrink-0 overflow-hidden rounded-full ring-2 ring-[#b81d18]">
            <Image src="/logo.png" alt="লোগো" fill className="object-cover" />
          </span>
          <div>
            <p className="font-heading text-base font-bold text-white">মানবতার বন্ধন ব্লাড সার্কেল সোসাইটি</p>
            <p className="mt-1 text-sm">নওগাঁ • স্থাপিত ২০২৪</p>
            <p className="mt-2 text-sm leading-relaxed">রক্ত দিন, জীবন বাঁচান — মানবতার সেবাতেই আমাদের বন্ধন।</p>
          </div>
        </div>
        <div>
          <p className="font-heading text-sm font-bold uppercase tracking-wider text-slate-200">দ্রুত লিংক</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/donors" className="hover:text-white transition">ডোনার লিস্ট</Link></li>
            <li><Link href="/donations" className="hover:text-white transition">ডোনেশন ও হিসাব</Link></li>
            <li><Link href="/volunteers" className="hover:text-white transition">স্বেচ্ছাসেবক নিবন্ধন</Link></li>
            <li><Link href="/gallery" className="hover:text-white transition">প্রোগ্রাম ও গ্যালারি</Link></li>
            <li><Link href="/ai" className="hover:text-white transition">AI সহায়তা</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-heading text-sm font-bold uppercase tracking-wider text-slate-200">গুরুত্বপূর্ণ নোটিশ</p>
          <p className="mt-3 text-sm leading-relaxed">
            রক্তদান একটি মহৎ ও সম্পূর্ণ স্বেচ্ছায় করা কাজ। রক্তদানের বিনিময়ে কোনো আর্থিক লেনদেন সম্পূর্ণ নিষিদ্ধ ও আইনত দণ্ডনীয়।
          </p>
        </div>
        <div>
          <p className="font-heading text-sm font-bold uppercase tracking-wider text-slate-200">যোগাযোগ</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-2 hover:text-white transition">
                <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-slate-200">
                  <MailIcon size={15} />
                </span>
                <span className="break-all">{CONTACT_EMAIL}</span>
              </a>
            </li>
            <li>
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-white transition"
              >
                <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#1877f2] text-white">
                  <FacebookIcon size={15} />
                </span>
                <span>ফেসবুক পেজ</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-500">
        © ২০২৪–২০২৬ মানবতার বন্ধন ব্লাড সার্কেল সোসাইটি, নওগাঁ। সর্বস্বত্ব সংরক্ষিত।
      </div>
    </footer>
  );
}
