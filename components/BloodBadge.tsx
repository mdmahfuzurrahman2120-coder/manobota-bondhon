import { BLOOD_BADGE } from "@/lib/constants";

export default function BloodBadge({ group, size = "md" }: { group: string; size?: "sm" | "md" | "lg" }) {
  const cls = size === "lg" ? "px-4 py-1.5 text-lg" : size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm";
  return (
    <span className={`inline-flex items-center rounded-lg bg-gradient-to-br font-bold text-white shadow-md ${BLOOD_BADGE[group] ?? "from-slate-600 to-slate-800"} ${cls}`}>
      {group}
    </span>
  );
}
