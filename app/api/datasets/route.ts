import { NextResponse } from "next/server";
import { loadRegistry } from "@/lib/db";

export async function GET() {
  return NextResponse.json(loadRegistry());
}
