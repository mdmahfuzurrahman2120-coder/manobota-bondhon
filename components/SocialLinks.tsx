import { Mail } from "lucide-react";

export const FACEBOOK_URL = "https://www.facebook.com/mbbcsn";
export const CONTACT_EMAIL = "mbbcsn@gmail.com";

export function MailIcon({ size = 18, className = "" }: { size?: number; className?: string }) {
  return <Mail size={size} className={className} aria-hidden="true" />;
}

export function FacebookIcon({ size = 18, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.49-3.92 3.77-3.92 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.9h2.78l-.44 2.9h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94Z" />
    </svg>
  );
}

export function FacebookButton({ className = "" }: { className?: string }) {
  return (
    <a
      href={FACEBOOK_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="আমাদের ফেসবুক পেজ"
      title="আমাদের ফেসবুক পেজ"
      className={`inline-flex items-center justify-center rounded-lg bg-[#1877f2] p-2 text-white transition hover:bg-[#0f63cf] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1877f2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0d0f] ${className}`}
    >
      <FacebookIcon size={18} />
    </a>
  );
}

export function MailButton({ className = "" }: { className?: string }) {
  return (
    <a
      href={`mailto:${CONTACT_EMAIL}`}
      aria-label={`ইমেইল করুন: ${CONTACT_EMAIL}`}
      title={CONTACT_EMAIL}
      className={`inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/10 p-2 text-slate-200 transition hover:bg-white/20 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0d0f] ${className}`}
    >
      <MailIcon size={18} />
    </a>
  );
}
