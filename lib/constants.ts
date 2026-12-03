// ---------- নওগাঁর ১১টি থানা ----------
export const THANAS = [
  "নওগাঁ সদর",
  "রাণীনগর",
  "আত্রাই",
  "বদলগাছী",
  "মহাদেবপুর",
  "মান্দা",
  "নিয়ামতপুর",
  "পত্নীতলা",
  "ধামইরহাট",
  "সাপাহার",
  "পোরশা",
] as const;

export const BLOOD_GROUPS = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"] as const;

// রক্তের গ্রুপভিত্তিক গ্র্যাডিয়েন্ট ব্যাজ
export const BLOOD_BADGE: Record<string, string> = {
  "O+": "bg-gradient-to-br from-red-600 to-rose-800",
  "O-": "bg-gradient-to-br from-red-700 to-rose-900",
  "A+": "bg-gradient-to-br from-blue-600 to-indigo-800",
  "A-": "bg-gradient-to-br from-blue-700 to-indigo-900",
  "B+": "bg-gradient-to-br from-purple-600 to-fuchsia-800",
  "B-": "bg-gradient-to-br from-purple-700 to-fuchsia-900",
  "AB+": "bg-gradient-to-br from-teal-600 to-cyan-800",
  "AB-": "bg-gradient-to-br from-teal-700 to-cyan-900",
};

// ১১টি থানার জুয়েল-টোন গ্র্যাডিয়েন্ট (হোমপেজ গ্রিড)
export const THANA_GRADIENTS = [
  "from-red-900/80 via-red-950 to-[#14060a]",
  "from-blue-900/80 via-blue-950 to-[#060a14]",
  "from-emerald-900/80 via-emerald-950 to-[#04140c]",
  "from-amber-800/80 via-amber-950 to-[#140e04]",
  "from-purple-900/80 via-purple-950 to-[#0d0514]",
  "from-cyan-900/80 via-cyan-950 to-[#04121a]",
  "from-pink-900/80 via-pink-950 to-[#160409]",
  "from-teal-900/80 via-teal-950 to-[#03130f]",
  "from-indigo-900/80 via-indigo-950 to-[#080a1a]",
  "from-orange-900/80 via-orange-950 to-[#150b03]",
  "from-fuchsia-900/80 via-fuchsia-950 to-[#12041a]",
];

// ---------- বাংলা সংখ্যা ও ফরম্যাটিং ----------
const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function bnNum(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function bnCurrency(amount: number): string {
  const rounded = Math.round(amount);
  const grouped = rounded.toLocaleString("en-IN"); // ১,২৩,৪৫৬ স্টাইল
  return "৳" + bnNum(grouped);
}

const BN_MONTHS = [
  "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
  "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর",
];

export function formatDateBn(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "—";
  return `${bnNum(d.getDate())} ${BN_MONTHS[d.getMonth()]} ${bnNum(d.getFullYear())}`;
}

// ---------- ৯০ দিনের যোগ্যতা হিসাব ----------
export function nextEligibleDate(lastDonation: string | null | undefined): string | null {
  if (!lastDonation) return null;
  const d = new Date(lastDonation);
  d.setDate(d.getDate() + 90);
  return d.toISOString().slice(0, 10);
}

export function isReady(lastDonation: string | null | undefined): boolean {
  if (!lastDonation) return true;
  const next = new Date(lastDonation);
  next.setDate(next.getDate() + 90);
  return new Date() >= next;
}

export function daysLeft(lastDonation: string): number {
  const next = new Date(lastDonation);
  next.setDate(next.getDate() + 90);
  return Math.max(0, Math.ceil((next.getTime() - Date.now()) / 86400000));
}
