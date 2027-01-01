import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  // Temporary frontend-only pass-through until custom JWT cookies are set up
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard(.*)", "/tasks(.*)", "/notes(.*)", "/calendar(.*)"],
};