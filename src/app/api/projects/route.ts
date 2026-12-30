import { NextResponse } from "next/server";
import { getProjectSummaries } from "@/lib/projects";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(getProjectSummaries());
}
