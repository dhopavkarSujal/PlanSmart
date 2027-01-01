import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "PlanSmart",
  description: "Personal productivity workspace for tasks, notes, calendar, and goals.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${inter.className} bg-[#F8FAFC] text-[#0F172A] antialiased`}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}