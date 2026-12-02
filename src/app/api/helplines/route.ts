import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { FALLBACK_HELPLINES } from "@/lib/initial-helplines";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";
    const category = searchParams.get("category") || "ALL";
    const scope = searchParams.get("scope") || "ALL";
    const language = searchParams.get("language") || "";
    const only24x7 = searchParams.get("only24x7") === "true";
    const tollFreeOnly = searchParams.get("tollFree") === "true";

    // Build Prisma query filters
    const where: any = {};

    if (category && category !== "ALL") {
      where.category = category;
    }

    if (scope && scope !== "ALL") {
      where.scope = scope;
    }

    if (only24x7) {
      where.is24x7 = true;
    }

    if (tollFreeOnly) {
      where.tollFree = true;
    }

    let helplines = await prisma.helpline.findMany({
      where,
      orderBy: [
        { priority: "desc" },
        { name: "asc" },
      ],
    });

    // If query string search or language filter specified, filter in memory or query
    if (search) {
      const q = search.toLowerCase();
      helplines = helplines.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          h.phoneNumber.toLowerCase().includes(q) ||
          (h.altPhoneNumber && h.altPhoneNumber.toLowerCase().includes(q)) ||
          h.description.toLowerCase().includes(q) ||
          h.languages.toLowerCase().includes(q) ||
          (h.address && h.address.toLowerCase().includes(q))
      );
    }

    if (language) {
      const l = language.toLowerCase();
      helplines = helplines.filter((h) => h.languages.toLowerCase().includes(l));
    }

    // Fallback if database is empty for any reason
    if (helplines.length === 0 && !search && category === "ALL" && scope === "ALL") {
      return NextResponse.json({ success: true, count: FALLBACK_HELPLINES.length, data: FALLBACK_HELPLINES, source: "fallback" });
    }

    return NextResponse.json({
      success: true,
      count: helplines.length,
      data: helplines,
      source: "database",
    });
  } catch (error: any) {
    console.error("Error fetching helplines:", error);
    // In case of database connection issue, gracefully return bundled fallbacks
    return NextResponse.json({
      success: true,
      count: FALLBACK_HELPLINES.length,
      data: FALLBACK_HELPLINES,
      source: "emergency_fallback",
      error: error.message,
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      phoneNumber,
      altPhoneNumber,
      description,
      category,
      scope,
      operatingHours,
      is24x7,
      languages,
      website,
      address,
      tollFree,
      verified,
      verificationBody,
      priority,
    } = body;

    if (!name || !phoneNumber || !description || !category || !scope) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: name, phoneNumber, description, category, scope" },
        { status: 400 }
      );
    }

    const created = await prisma.helpline.create({
      data: {
        name,
        phoneNumber,
        altPhoneNumber: altPhoneNumber || null,
        description,
        category,
        scope,
        operatingHours: operatingHours || "24/7 (365 Days)",
        is24x7: is24x7 ?? true,
        languages: languages || "English, Kannada, Hindi",
        website: website || null,
        address: address || null,
        tollFree: tollFree ?? true,
        verified: verified ?? true,
        verificationBody: verificationBody || "MoHFW / Regional Medical Board",
        priority: priority ? parseInt(priority, 10) : 50,
      },
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating helpline:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create helpline" },
      { status: 500 }
    );
  }
}
