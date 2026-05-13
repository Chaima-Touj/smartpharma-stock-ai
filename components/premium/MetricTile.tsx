import type { LucideIcon } from "lucide-react";

export function MetricTile({
  title,
  value,
  detail,
  icon: Icon,
  tone = "mint"
}: {
  title: string;
  value: string | number;
  detail: string;
  icon: LucideIcon;
  tone?: "mint" | "coral" | "amber" | "slate";
}) {
  const color = {
    mint: "text-mint bg-mint/12 border-mint/20",
    coral: "text-coral bg-coral/12 border-coral/20",
    amber: "text-amber bg-amber/12 border-amber/20",
    slate: "text-white bg-white/[0.05] border-white/10"
  }[tone];

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-2xl shadow-black/10 backdrop-blur-xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/45">{title}</p>
          <p className="mt-3 text-3xl font-black tracking-tight text-white">{value}</p>
        </div>
        <div className={`rounded-xl border p-2.5 ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-4 text-sm leading-5 text-white/55">{detail}</p>
    </div>
  );
}
