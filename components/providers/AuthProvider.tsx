"use client";

import { AuthProviderCore } from "@/hooks/use-auth";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return <AuthProviderCore>{children}</AuthProviderCore>;
}
