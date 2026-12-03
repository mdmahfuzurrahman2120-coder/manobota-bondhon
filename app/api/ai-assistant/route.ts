import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "public-anon-key-placeholder"
);

type ChatMsg = { role: "system" | "user" | "assistant"; content: string };

async function buildGroundingContext(): Promise<string> {
  const [{ data: donors }, { data: ledger }] = await Promise.all([
    supabase.from("donors").select("name,blood_group,thana,village,age,total_donations,last_donation_date").limit(500),
    supabase.from("ledger").select("type,amount,note,method,created_at").order("created_at", { ascending: false }).limit(200),
  ]);

  const today = new Date().toISOString().slice(0, 10);
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 90);
  const cutoffStr = cutoff.toISOString().slice(0, 10);

  const lines: string[] = [`আজকের তারিখ: ${today}`];

  // ডোনার সারসংক্ষেপ
  const dRows = donors ?? [];
  const ready = dRows.filter((d: { last_donation_date: string | null }) => !d.last_donation_date || d.last_donation_date <= cutoffStr);
  lines.push(`মোট ডোনার: ${dRows.length} জন; ৯০ দিনের নিয়মে এখন রক্তদানে প্রস্তুত: ${ready.length} জন।`);

  const byGroupReady: Record<string, number> = {};
  for (const d of ready) byGroupReady[d.blood_group] = (byGroupReady[d.blood_group] ?? 0) + 1;
  lines.push(`গ্রুপভিত্তিক প্রস্তুত ডোনার: ${JSON.stringify(byGroupReady)}`);

  const byThana: Record<string, { total: number; ready: number }> = {};
  for (const d of dRows) {
    byThana[d.thana] ??= { total: 0, ready: 0 };
    byThana[d.thana].total++;
    if (ready.includes(d)) byThana[d.thana].ready++;
  }
  lines.push(`থানাভিত্তিক ডোনার: ${JSON.stringify(byThana)}`);

  // ব্যক্তিগত প্রস্তুত ডোনার তালিকা (নাম ছাড়া নয় — সাইটে সর্বজনীন তথ্য)
  const readyList = ready.slice(0, 60).map(
    (d: { name: string; blood_group: string; thana: string; village: string | null }) =>
      `${d.name} (${d.blood_group}, ${d.thana}${d.village ? `, ${d.village}` : ""})`
  );
  if (readyList.length) lines.push(`প্রস্তুত ডোনারদের নাম: ${readyList.join("; ")}`);

  // আর্থিক সারসংক্ষেপ
  const lRows = ledger ?? [];
  const income = lRows.filter((r: { type: string }) => r.type === "income").reduce((s: number, r: { amount: number }) => s + Number(r.amount), 0);
  const expense = lRows.filter((r: { type: string }) => r.type === "expense").reduce((s: number, r: { amount: number }) => s + Number(r.amount), 0);
  lines.push(`ফান্ড: মোট আয় ${income} টাকা, মোট ব্যয় ${expense} টাকা, বর্তমান ব্যালেন্স ${income - expense} টাকা।`);
  const recent = lRows.slice(0, 15).map(
    (r: { type: string; amount: number; note: string | null; created_at: string }) =>
      `${r.created_at.slice(0, 10)} ${r.type === "income" ? "আয়" : "ব্যয়"} ${r.amount} টাকা${r.note ? ` (${r.note})` : ""}`
  );
  if (recent.length) lines.push(`সাম্প্রতিক হিসাব: ${recent.join("; ")}`);

  return lines.join("\n");
}

export async function POST(req: Request) {
  try {
    const { message, history } = (await req.json()) as { message?: string; history?: ChatMsg[] };
    if (!message) return NextResponse.json({ error: "বার্তা খালি রাখা যাবে না।" }, { status: 400 });

    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        error: "AI সেবা এখনো কনফিগার করা হয়নি (NVIDIA_API_KEY সেট করা নেই)। অনুগ্রহ করে পরে আবার চেষ্টা করুন।",
      }, { status: 503 });
    }

    const context = await buildGroundingContext();

    const messages: ChatMsg[] = [
      {
        role: "system",
        content: `তুমি "মানবতার বন্ধন ব্লাড সার্কেল সোসাইটি, নওগাঁ" (স্থাপিত ২০২৪)-এর দাপ্তরিক AI সহায়ক। সবসময় সহজ, উষ্ণ ও শিষ্টাচারপূর্ণ বাংলায় উত্তর দাও।

নিয়ম:
- নিচের লাইভ ডেটা থেকে ডোনার খোঁজা, থানা/গ্রুপভিত্তিক তথ্য ও ফান্ডের হিসাবের উত্তর দাও। ডেটার বাইরে যাওয়ার দরকার নেই; না জানলে সৎভাবে বলো।
- এই সংগঠনে রক্তদান সম্পূর্ণ স্বেচ্ছায় ও বিনামূল্যে। রক্তদানের বিনিময়ে কোনো আর্থিক লেনদেন কঠোরভাবে নিষিদ্ধ — এই সতর্কবার্তা প্রাসঙ্গিক হলে স্মরণ করিয়ে দাও।
- ডোনারের ফোন নম্বর সরাসরি না দিয়ে ওয়েবসাইটের "ডোনার লিস্ট" পেজে যেতে বলো।
- উত্তর সংক্ষিপ্ত অনুচ্ছেদ বা বুলেট আকারে দাও।

লাইভ ডেটা:
${context}`,
      },
      ...(history ?? []).slice(-8).filter((m) => m.role !== "system"),
      { role: "user", content: message },
    ];

    const res = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "meta/llama-3.1-70b-instruct",
        messages,
        temperature: 0.5,
        top_p: 0.9,
        max_tokens: 1024,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("NVIDIA API error:", res.status, errText);
      return NextResponse.json({ error: "AI সার্ভারে সাময়িক সমস্যা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।" }, { status: 502 });
    }

    const data = await res.json();
    const reply: string | undefined = data?.choices?.[0]?.message?.content;
    return NextResponse.json({ reply: reply ?? "দুঃখিত, উত্তর তৈরি করা যায়নি।" });
  } catch (e) {
    console.error("AI assistant error:", e);
    return NextResponse.json({ error: "অপ্রত্যাশিত সমস্যা হয়েছে, আবার চেষ্টা করুন।" }, { status: 500 });
  }
}
