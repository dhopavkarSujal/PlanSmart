"use client";

import { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Login submitted:", { email, password });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-[#0F172A]">Sign In to PlanSmart</h1>
        <p className="mt-1 text-sm text-[#64748B]">Enter your details to access your workspace.</p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-[#334155]">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#334155]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="mt-2 w-full rounded-lg bg-[#4F46E5] py-2.5 text-sm font-medium text-white hover:bg-[#4338CA]"
          >
            Sign In
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          Don't have an account?{" "}
          <Link href="/register" className="font-medium text-[#4F46E5] hover:underline">
            Register
          </Link>
        </p>
      </div>
    </main>
  );
}