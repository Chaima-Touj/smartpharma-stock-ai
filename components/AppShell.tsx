import Link from "next/link";
import { Activity, AlertTriangle, BarChart3, LayoutDashboard, PackagePlus, Pill } from "lucide-react";
import { AssistantButton } from "@/components/assistant/AssistantButton";
import { AuthMenu } from "@/components/auth/AuthMenu";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/medicines", label: "Medicines", icon: Pill },
  { href: "/medicines/new", label: "Add medicine", icon: PackagePlus },
  { href: "/alerts", label: "Alerts", icon: AlertTriangle },
  { href: "/analytics", label: "Analytics & predictions", icon: BarChart3 }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#07110f] text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-white/10 bg-[#091512] px-4 py-5 lg:block">
        <Link href="/dashboard" className="flex items-center gap-3 rounded-xl">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-mint text-ink">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-black text-white">SmartPharma</p>
            <p className="text-xs font-semibold text-mint/80">Stock AI</p>
          </div>
        </Link>
        <nav className="mt-8 space-y-1">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              prefetch
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/65 transition hover:bg-white/[0.07] hover:text-white"
            >
              <item.icon className="h-4 w-4 text-white/45" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-5 left-4 right-4 rounded-xl border border-white/10 bg-white/[0.04] p-3">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-mint">Demo mode</p>
          <p className="mt-1 text-xs leading-5 text-white/55">Works with PostgreSQL or local fallback data.</p>
        </div>
      </aside>
      <main className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-white/10 bg-[#07110f]/95 px-4 py-4 backdrop-blur md:px-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-mint/75">Pharmacy inventory intelligence</p>
              <h1 className="mt-1 text-xl font-black text-white">SmartPharma Stock AI</h1>
            </div>
            <AuthMenu />
          </div>
        </header>
        <div className="px-4 py-6 md:px-8">{children}</div>
      </main>
      <AssistantButton />
    </div>
  );
}
