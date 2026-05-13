import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#07110f] px-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(142,214,176,0.24),transparent_35%),radial-gradient(circle_at_70%_20%,rgba(230,107,88,0.16),transparent_26%)]" />
      <div className="relative z-10 grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1fr_420px]">
        <div className="hidden lg:block">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-mint/80">Investor demo workspace</p>
          <h2 className="mt-5 max-w-3xl text-6xl font-black leading-[1.02] tracking-tight text-white">
            Predict, prioritize and protect pharmacy inventory.
          </h2>
          <p className="mt-6 max-w-xl text-base leading-7 text-white/55">
            A modern AI command center for stockouts, expiration control and pharmacist decision support.
          </p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
