import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 text-[#0F172A]">
      <h1 className="text-3xl font-bold">Welcome to PlanSmart</h1>
      <p className="mt-2 text-[#64748B]">Personal productivity & task management workspace.</p>
      
      <div className="mt-6 flex gap-4">
        <Link 
          href="/login" 
          className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA]"
        >
          Sign In
        </Link>
        <Link 
          href="/register" 
          className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#334155] hover:bg-slate-50"
        >
          Create Account
        </Link>
      </div>
    </main>
  );
}