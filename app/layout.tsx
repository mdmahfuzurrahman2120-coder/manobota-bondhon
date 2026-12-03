import type { Metadata } from "next";
import { Noto_Serif_Bengali, Hind_Siliguri, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import WarningBanner from "@/components/WarningBanner";
import InstallPrompt from "@/components/InstallPrompt";
import Footer from "@/components/Footer";
import { ComplaintProvider } from "@/components/ComplaintContext";

const noto = Noto_Serif_Bengali({
  subsets: ["bengali"], weight: ["400", "500", "600", "700", "800", "900"], variable: "--font-noto", display: "swap",
});
const hind = Hind_Siliguri({
  subsets: ["bengali"], weight: ["300", "400", "500", "600", "700"], variable: "--font-hind", display: "swap",
});
const jetbrains = JetBrains_Mono({
  subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-jbmono", display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://manobota-bondhon.vercel.app"),
  title: "মানবতার বন্ধন নওগাঁ | MBBCS Naogaon - Blood Circle Society",
  description:
    "মানবতার বন্ধন ব্লাড সার্কেল সোসাইটি নওগাঁ (স্থাপিত ২০২৪) — নওগাঁর ১১টি থানার স্বেচ্ছাসেবী রক্তদাতাদের নেটওয়ার্ক। বিনামূল্যে ডোনার খুঁজুন, রক্ত দিন, জীবন বাঁচান। | Manobota Bondhon (MBBCS Naogaon) — a free voluntary blood donor network across all 11 thanas of Naogaon, Bangladesh. Find blood donors, donate blood, save lives.",
  keywords: [
    "Manobota Bondhon",
    "MBBCS Naogaon",
    "Manobota Blood Naogaon",
    "মানবতার বন্ধন নওগাঁ",
    "নওগাঁ রক্তদাতা",
    "Naogaon Blood Donor",
    "raninagar blood",
    "মানবতার বন্ধন ব্লাড সার্কেল সোসাইটি",
    "নওগাঁ রক্তদান",
    "blood donor Naogaon",
    "রক্তের গ্রুপ ডোনার",
    "blood bank Naogaon",
  ],
  authors: [{ name: "মানবতার বন্ধন ব্লাড সার্কেল সোসাইটি, নওগাঁ" }],
  openGraph: {
    title: "মানবতার বন্ধন নওগাঁ | MBBCS Naogaon - Blood Circle Society",
    description:
      "নওগাঁর ১১টি থানার স্বেচ্ছাসেবী রক্তদাতা নেটওয়ার্ক — Manobota Bondhon (MBBCS Naogaon). বিনামূল্যে ডোনার খুঁজুন, রক্ত দিন, জীবন বাঁচান।",
    images: ["/logo.png"],
    locale: "bn_BD",
    type: "website",
  },
  icons: { icon: "/logo.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${noto.variable} ${hind.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen antialiased">
        <ComplaintProvider>
          <Header />
          <WarningBanner />
          <InstallPrompt />
          <main className="min-h-[60vh]">{children}</main>
          <Footer />
        </ComplaintProvider>
      </body>
    </html>
  );
}
