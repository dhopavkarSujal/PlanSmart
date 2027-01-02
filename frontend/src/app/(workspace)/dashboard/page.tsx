"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchApi, ApiError } from "@/lib/api";

interface AuthUser {
  id: string;
  name: string | null;
  email: string;
  avatarUrl: string | null;
  createdAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      try {
        const res = await fetchApi<{ status: string; user: AuthUser }>("/auth/me");
        if (active) setUser(res.user);
      } catch (err) {
        if (!active) return;

        if (err instanceof ApiError && err.status === 401) {
          await fetchApi("/auth/logout", { method: "POST" }).catch(() => {});
          router.replace("/login");
          router.refresh();
          return;
        }

        setError(
          err instanceof ApiError ? err.message : "Failed to load session."
        );
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadSession();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleLogout() {
    await fetchApi("/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/login");
    router.refresh();
  }

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-[#64748B]">
        Loading workspace...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC] p-6 text-[#0F172A]">
      <header className="flex items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white px-6 py-4 shadow-sm">
        <div>
          <h1 className="text-xl font-semibold">PlanSmart Dashboard</h1>
          <p className="text-xs text-[#64748B]">
            Signed in as {user?.email || "—"}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] hover:text-[#F43F5E]"
        >
          Log out
        </button>
      </header>

      <section className="mt-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
        {error ? (
          <p className="text-sm text-[#F43F5E]">{error}</p>
        ) : (
          <>
            <h2 className="text-lg font-medium">
              Welcome, {user?.name || "there"}!
            </h2>
            <p className="mt-1 text-sm text-[#10B981]">
              Session verified via HttpOnly cookie + Neon PostgreSQL.
            </p>
          </>
        )}
      </section>
    </main>
  );
}