"use client";

import { useEffect, useState } from "react";
import { useUser, UserButton } from "@clerk/nextjs";
import { fetchApi } from "@/lib/api";

export default function DashboardPage() {
  const { isLoaded, isSignedIn, user } = useUser();
  const [syncStatus, setSyncStatus] = useState<string>("Syncing with database...");

  useEffect(() => {
    async function syncUserData() {
      if (!isLoaded || !isSignedIn || !user) return;

      try {
        await fetchApi("/users/sync", {
          method: "POST",
          body: JSON.stringify({
            clerkUserId: user.id,
            email: user.primaryEmailAddress?.emailAddress,
            name: user.fullName || user.firstName || "PlanSmart User",
            avatarUrl: user.imageUrl,
          }),
        });
        setSyncStatus("Synced with Neon PostgreSQL!");
      } catch (err) {
        console.error("User sync failed:", err);
        setSyncStatus("Failed to sync user data.");
      }
    }

    syncUserData();
  }, [isLoaded, isSignedIn, user]);

  if (!isLoaded) return <div className="p-6">Loading...</div>;

  return (
    <main className="min-h-screen bg-[#F8FAFC] p-6 text-[#0F172A]">
      <header className="flex items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white px-6 py-4 shadow-sm">
        <h1 className="text-xl font-semibold">PlanSmart Dashboard</h1>
        <UserButton />
      </header>

      <section className="mt-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
        <h2 className="text-lg font-medium">Welcome, {user?.firstName}!</h2>
        <p className="mt-2 text-sm text-[#64748B]">Database Status: <span className="font-semibold text-[#10B981]">{syncStatus}</span></p>
      </section>
    </main>
  );
}