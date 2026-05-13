"use client";

import Link from "next/link";
import { LogOut, UserCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/Badge";

export function AuthMenu() {
  const { user, isAuthenticated, loading, logout } = useAuth();

  if (loading) {
    return <div className="h-9 w-24 rounded-xl border border-white/10 bg-white/[0.04]" aria-label="Loading account" />;
  }

  if (!isAuthenticated || !user) {
    return (
      <Link href="/login" className="rounded-xl border border-white/10 px-3 py-2 text-sm font-bold text-white/75 hover:bg-white/10">
        Login
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 sm:flex">
        <UserCircle className="h-4 w-4 text-mint" />
        <span className="text-sm font-bold text-white">{user.name || "Admin"}</span>
        <Badge tone="INFO">{user.role}</Badge>
      </div>
      <button
        onClick={logout}
        className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm font-bold text-white/70 transition active:scale-95 hover:bg-white/10 hover:text-white"
      >
        <LogOut className="h-4 w-4" />
        Logout
      </button>
    </div>
  );
}
