const suggestions = [
  "Résume l’état du stock.",
  "Quels médicaments expirent bientôt ?",
  "Which medicines will run out this week?",
  "Chnouma les médicaments eli stock mte3hom faible ?",
  "Donne-moi les alertes critiques.",
  "شنوّة الأدوية اللي باش توفى قريب؟"
];

export function AssistantSuggestions({ onPick }: { onPick: (question: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {suggestions.map((suggestion) => (
        <button
          key={suggestion}
          onClick={() => onPick(suggestion)}
          className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-left text-xs font-semibold text-white/62 transition hover:border-mint/30 hover:bg-mint/10 hover:text-white"
        >
          {suggestion}
        </button>
      ))}
    </div>
  );
}
