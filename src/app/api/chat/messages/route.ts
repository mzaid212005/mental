import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifySessionToken, verifyPatientSessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const consultationId = searchParams.get("consultationId");
    const roomId = searchParams.get("roomId");
    const patientCode = searchParams.get("patientCode");

    if (!consultationId && !roomId && !patientCode) {
      return NextResponse.json(
        { error: "Provide consultationId, roomId, or patientCode." },
        { status: 400 }
      );
    }

    const orConditions: any[] = [];

    if (consultationId) {
      orConditions.push({ consultationId });
    }

    if (roomId) {
      orConditions.push({ roomId });
      // Also look up any consultation associated with this roomId
      const matchingConsult = await prisma.consultationRequest.findFirst({
        where: {
          OR: [
            { telehealthLink: { contains: roomId } },
            { id: roomId },
          ],
        },
        select: { id: true },
      });
      if (matchingConsult) {
        orConditions.push({ consultationId: matchingConsult.id });
      }
    }

    if (patientCode) {
      const consults = await prisma.consultationRequest.findMany({
        where: { patientCode },
        select: { id: true, patientId: true },
      });
      consults.forEach((c) => {
        orConditions.push({ consultationId: c.id });
        if (c.patientId) {
          orConditions.push({ patientId: c.patientId });
        }
      });
    }

    const messages = await prisma.chatMessage.findMany({
      where: {
        OR: orConditions,
      },
      orderBy: { createdAt: "asc" },
      take: 100,
    });

    return NextResponse.json({
      success: true,
      messages: messages.map((m) => ({
        id: m.id,
        consultationId: m.consultationId,
        roomId: m.roomId,
        patientId: m.patientId,
        senderRole: m.senderRole,
        senderName: m.senderName,
        content: m.content,
        createdAt: m.createdAt.toISOString(),
      })),
    });
  } catch (error: any) {
    console.error("Error fetching chat messages:", error);
    return NextResponse.json(
      { error: "Failed to retrieve chat messages." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { consultationId, roomId, patientCode, content } = body;

    if (!content || typeof content !== "string" || !content.trim()) {
      return NextResponse.json(
        { error: "Message content cannot be empty." },
        { status: 400 }
      );
    }

    const trimmedContent = content.trim();
    if (trimmedContent.length > 2000) {
      return NextResponse.json(
        { error: "Message cannot exceed 2000 characters." },
        { status: 400 }
      );
    }

    let finalConsultationId = consultationId || null;
    let finalRoomId = roomId || null;
    let finalPatientId: string | null = null;
    let senderRole: string = body.senderRole || "PATIENT";
    let senderName: string = body.senderName || "User";

    // 1. Check if Doctor/Staff session token is present
    const staffToken = req.cookies.get("session_token")?.value;
    if (staffToken) {
      const staffPayload = verifySessionToken(staffToken);
      if (staffPayload) {
        senderRole = staffPayload.role === "ADMIN" ? "ADMIN" : "DOCTOR";
        senderName = staffPayload.name;
      }
    }

    // 2. Check if Patient session token is present (if not staff)
    if (senderRole !== "DOCTOR" && senderRole !== "ADMIN") {
      const patientToken = req.cookies.get("patient_session")?.value;
      if (patientToken) {
        const patientPayload = verifyPatientSessionToken(patientToken);
        if (patientPayload) {
          senderRole = "PATIENT";
          senderName = patientPayload.name;
          finalPatientId = patientPayload.patientId;
        }
      }
    }

    // 3. If consultationId not directly provided, find by roomId or patientCode
    if (!finalConsultationId && roomId) {
      const matched = await prisma.consultationRequest.findFirst({
        where: {
          OR: [
            { telehealthLink: { contains: roomId } },
            { id: roomId },
          ],
        },
        select: { id: true, patientId: true, patientAlias: true },
      });
      if (matched) {
        finalConsultationId = matched.id;
        if (!finalPatientId && matched.patientId) {
          finalPatientId = matched.patientId;
        }
        if (senderRole === "PATIENT" && !body.senderName) {
          senderName = matched.patientAlias || "Patient";
        }
      }
    }

    if (!finalConsultationId && patientCode) {
      const matched = await prisma.consultationRequest.findFirst({
        where: { patientCode },
        orderBy: { updatedAt: "desc" },
        select: { id: true, patientId: true, patientAlias: true },
      });
      if (matched) {
        finalConsultationId = matched.id;
        if (!finalPatientId && matched.patientId) {
          finalPatientId = matched.patientId;
        }
        if (senderRole === "PATIENT" && !body.senderName) {
          senderName = matched.patientAlias || "Patient";
        }
      }
    }

    // Ensure we have at least consultationId or roomId
    if (!finalConsultationId && !finalRoomId) {
      return NextResponse.json(
        { error: "Message must be linked to a consultation or roomId." },
        { status: 400 }
      );
    }

    const created = await prisma.chatMessage.create({
      data: {
        consultationId: finalConsultationId,
        roomId: finalRoomId,
        patientId: finalPatientId,
        senderRole,
        senderName,
        content: trimmedContent,
      },
    });

    return NextResponse.json({
      success: true,
      message: {
        id: created.id,
        consultationId: created.consultationId,
        roomId: created.roomId,
        patientId: created.patientId,
        senderRole: created.senderRole,
        senderName: created.senderName,
        content: created.content,
        createdAt: created.createdAt.toISOString(),
      },
    });
  } catch (error: any) {
    console.error("Error creating chat message:", error);
    return NextResponse.json(
      { error: "Failed to send message." },
      { status: 500 }
    );
  }
}
