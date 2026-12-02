import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const myths = await prisma.mythBuster.findMany({
      orderBy: { order: "asc" },
    });

    return NextResponse.json({ success: true, count: myths.length, data: myths });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
