import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { FALLBACK_HELPLINES } from "@/lib/initial-helplines";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    // Check if helplines exist
    const count = await prisma.helpline.count();
    if (count === 0) {
      for (const item of FALLBACK_HELPLINES) {
        await prisma.helpline.create({
          data: {
            ...item,
            id: undefined, // let cuid generate
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Database checked and synced successfully.",
      currentCount: await prisma.helpline.count(),
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
