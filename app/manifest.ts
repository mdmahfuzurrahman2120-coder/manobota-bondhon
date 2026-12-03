import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "মানবতার বন্ধন ব্লাড সার্কেল সোসাইটি নওগাঁ",
    short_name: "মানবতার বন্ধন",
    description:
      "নওগাঁর ১১টি থানার স্বেচ্ছাসেবী রক্তদাতা নেটওয়ার্ক — বিনামূল্যে ডোনার খুঁজুন, রক্ত দিন, জীবন বাঁচান।",
    id: "/",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    theme_color: "#B81D18",
    background_color: "#0D0D0F",
    lang: "bn",
    dir: "ltr",
    categories: ["health", "social", "medical"],
    icons: [
      { src: "/logo.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/logo.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/logo.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
