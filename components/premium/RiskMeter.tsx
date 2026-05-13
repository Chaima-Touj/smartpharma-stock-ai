export function RiskMeter({ score, label }: { score: number; label: string }) {
  const tone = score >= 80 ? "bg-coral" : score >= 60 ? "bg-amber" : score >= 35 ? "bg-yellow-300" : "bg-mint";

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm font-bold">
        <span className="text-white/70">{label}</span>
        <span className="text-white">{score}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${Math.max(0, Math.min(100, score))}%` }} />
      </div>
    </div>
  );
}
