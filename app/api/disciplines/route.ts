import { NextResponse } from "next/server";
import { getDisciplines } from "@/lib/data";
import { requireSession } from "@/lib/role-gate";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireSession();
  if (auth.response) return auth.response;
  const disciplines = await getDisciplines();
  return NextResponse.json(disciplines);
}
