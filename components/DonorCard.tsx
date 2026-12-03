"use client";

import { useState } from "react";
import { Phone, Copy, Check, MapPin, Home, CalendarCheck, CalendarClock, User } from "lucide-react";
import BloodBadge from "./BloodBadge";
import { bnNum, formatDateBn, isReady, nextEligibleDate, daysLeft } from "@/lib/constants";

export type Donor = {
  id: string;
  user_id: string;
  name: string;
  age: number | null;
  blood_group: string;
  thana: string;
  village: string | null;
  house: string | null;
  phone: string;
  total_donations: number;
  last_donation_date: string | null;
};

export default function DonorCard({ donor }: { donor: Donor }) {
  const [copied, setCopied] = useState(false);
  const ready = isReady(donor.last_donation_date);
  const nextDate = nextEligibleDate(donor.last_donation_date);

  function copyPhone() {
    navigator.clipboard.writeText(donor.phone);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg hover:-translate-y-0.5">
      <div className={`flex items-center justify-between px-4 py-2.5 ${ready ? "bg-emerald-600/95" : "bg-amber-600/95"}`}>
        <span className="text-xs font-bold text-white">
          {ready ? "● রক্তদানের জন্য প্রস্তুত" : `● অপেক্ষমাণ — আরও ${bnNum(daysLeft(donor.last_donation_date!))} দিন`}
        </span>
        <span className="font-mono text-xs font-semibold text-white/85">{donor.user_id}</span>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-heading text-lg font-bold text-slate-900">{donor.name}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
              <User size={12} /> বয়: {donor.age ? bnNum(donor.age) : "—"} বছর
            </p>
          </div>
          <BloodBadge group={donor.blood_group} size="lg" />
        </div>

        <div className="mt-3 space-y-1 text-sm text-slate-700">
          <p className="flex items-center gap-1.5"><MapPin size={14} className="text-[#b81d18]" /> {donor.thana} থানা{donor.village ? `, ${donor.village}` : ""}</p>
          {donor.house && <p className="flex items-center gap-1.5"><Home size={14} className="text-[#b81d18]" /> {donor.house}</p>}
          <p className="flex items-center gap-1.5 text-slate-600">
            <span className="text-[#b81d18]">🩸</span> মোট রক্তদান: <b className="text-slate-900">{bnNum(donor.total_donations)}</b> বার
          </p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-600">
          <p className="flex items-center gap-1.5"><CalendarCheck size={13} className="text-slate-400" /> সর্বশেষ: {formatDateBn(donor.last_donation_date)}</p>
          <p className="flex items-center gap-1.5">
            <CalendarClock size={13} className={ready ? "text-emerald-500" : "text-amber-500"} />
            {ready ? "এখনই রক্ত দিতে পারবেন" : `পরবর্তী যোগ্য: ${formatDateBn(nextDate)}`}
          </p>
        </div>

        <div className="mt-3 flex gap-2">
          <a href={`tel:${donor.phone}`}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500">
            <Phone size={15} /> কল করুন
          </a>
          <button onClick={copyPhone}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-300">
            {copied ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
            <span className="font-mono">{copied ? "কপি হয়েছে" : bnNum(donor.phone)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
