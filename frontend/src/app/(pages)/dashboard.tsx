export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] p-6 text-[#0F172A]">
      <header className="flex items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white px-6 py-4 shadow-sm">
        <h1 className="text-xl font-semibold">PlanSmart Dashboard</h1>
        <div className="h-8 w-8 rounded-full bg-[#4F46E5] flex items-center justify-center text-white text-sm font-bold">
          P
        </div>
      </header>

      <section className="mt-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
        <h2 className="text-lg font-medium">Welcome to PlanSmart</h2>
        <p className="mt-2 text-sm text-[#64748B]">
          Frontend layout established. Ready for custom Neon database integration.
        </p>
      </section>
    </main>
  );
}