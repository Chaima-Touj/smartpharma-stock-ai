import { clsx } from "clsx";

const variants: Record<string, string> = {
  CRITICAL: "border-coral bg-coral text-white shadow-sm",
  HIGH: "border-amber bg-amber text-ink shadow-sm",
  WARNING: "border-yellow-200 bg-yellow-100 text-yellow-900",
  INFO: "border-mint/60 bg-mint/25 text-moss",
  Critique: "border-coral bg-coral text-white shadow-sm",
  Élevé: "border-amber bg-amber text-ink shadow-sm",
  Modéré: "border-yellow-200 bg-yellow-100 text-yellow-900",
  Faible: "border-mint/60 bg-mint/25 text-moss"
};

const dots: Record<string, string> = {
  CRITICAL: "bg-white",
  HIGH: "bg-ink",
  WARNING: "bg-yellow-600",
  INFO: "bg-moss",
  Critique: "bg-white",
  Élevé: "bg-ink",
  Modéré: "bg-yellow-600",
  Faible: "bg-moss"
};

export function Badge({ children, tone, pulse = false }: { children: React.ReactNode; tone?: string; pulse?: boolean }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold",
        variants[tone ?? ""] ?? "border-slate-200 bg-slate-100 text-slate-700"
      )}
    >
      <span className={clsx("h-1.5 w-1.5 rounded-full", dots[tone ?? ""] ?? "bg-slate-500", pulse && "animate-pulse")} />
      {children}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: "P0" | "P1" | "P2" }) {
  const tone = priority === "P0" ? "CRITICAL" : priority === "P1" ? "HIGH" : "INFO";
  return (
    <Badge tone={tone} pulse={priority === "P0"}>
      {priority}
    </Badge>
  );
}
