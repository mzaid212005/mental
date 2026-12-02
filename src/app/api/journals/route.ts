import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function generateUniquePatientCode(): Promise<string> {
  let attempts = 0;
  while (attempts < 10) {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const code = `PT-${randomSuffix}`;
    const existing = await prisma.patient.findUnique({
      where: { patientCode: code },
    });
    if (!existing) {
      return code;
    }
    attempts++;
  }
  return `PT-${Date.now().toString().slice(-4)}`;
}

/**
 * GET /api/journals?patientCode=PT-XXXX
 * Retrieves all journal & mood entries linked to a patient code
 */
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const patientCode = url.searchParams.get("patientCode")?.trim();

    if (!patientCode) {
      return NextResponse.json(
        { error: "patientCode query parameter is required." },
        { status: 400 }
      );
    }

    const patient = await prisma.patient.findUnique({
      where: { patientCode },
      include: {
        assignedDoctor: {
          select: {
            id: true,
            name: true,
            specialization: true,
            hospital: true,
          },
        },
        moodEntries: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!patient) {
      return NextResponse.json(
        { error: "No patient record found for this tracking code.", notFound: true },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      patient: {
        id: patient.id,
        patientCode: patient.patientCode,
        name: patient.name,
        assignedDoctor: patient.assignedDoctor,
        riskStatus: patient.riskStatus,
      },
      entries: patient.moodEntries.map((m) => ({
        id: m.id,
        timestamp: m.createdAt.getTime(),
        dateStr: m.createdAt.toLocaleDateString("en-IN", {
          weekday: "short",
          month: "short",
          day: "numeric",
        }),
        mood: m.mood,
        score: m.score,
        energy: Math.round(m.energyLevel / 2) || 3,
        energyLevel: m.energyLevel,
        tags: m.tags ? m.tags.split(",").map((t) => t.trim()) : [],
        notes: m.notes || undefined,
        doctorFeedback: m.doctorFeedback || undefined,
        reviewedAt: m.reviewedAt ? m.reviewedAt.toISOString() : undefined,
      })),
    });
  } catch (error: any) {
    console.error("Error fetching journals:", error);
    return NextResponse.json(
      { error: "Failed to retrieve journal entries." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/journals
 * Creates and connects a daily mood journal entry to a patient & consulting doctor
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      patientCode,
      doctorId,
      patientAlias,
      mood,
      score,
      energy,
      energyLevel,
      notes,
      tags,
    } = body;

    if (!mood || typeof score !== "number") {
      return NextResponse.json(
        { error: "Mood and score are required fields." },
        { status: 400 }
      );
    }

    let patient: any = null;

    // 1. If patientCode is provided, find existing patient
    if (patientCode && typeof patientCode === "string" && patientCode.trim().length > 0) {
      patient = await prisma.patient.findUnique({
        where: { patientCode: patientCode.trim() },
        include: { assignedDoctor: true },
      });
    }

    // 2. If patient does not exist or wasn't provided, create a new connected patient record
    if (!patient) {
      const newCode = await generateUniquePatientCode();
      const displayName =
        patientAlias && patientAlias.trim().length > 0
          ? patientAlias.trim()
          : `Student #${newCode.slice(-4)}`;

      // Resolve doctor if requested
      let doctorToAssign = doctorId || null;
      if (!doctorToAssign) {
        // Auto-assign first available doctor
        const defaultDoctor = await prisma.clinicalUser.findFirst({
          where: { role: "DOCTOR", isActive: true },
        });
        if (defaultDoctor) {
          doctorToAssign = defaultDoctor.id;
        }
      }

      patient = await prisma.patient.create({
        data: {
          patientCode: newCode,
          name: displayName,
          assignedDoctorId: doctorToAssign,
          riskStatus: mood === "distressed" || score <= 1 ? "MODERATE" : "LOW",
          clinicalNotes: `Patient connected via Daily Mood Journal check-in on ${new Date().toLocaleDateString()}. Initial mood: ${mood} (Score: ${score}/5).`,
        },
        include: { assignedDoctor: true },
      });
    } else {
      // If patient exists and chose a specific doctor to connect with
      if (doctorId && patient.assignedDoctorId !== doctorId) {
        patient = await prisma.patient.update({
          where: { id: patient.id },
          data: { assignedDoctorId: doctorId },
          include: { assignedDoctor: true },
        });
      }
    }

    // 3. Compute energy level (1-10 scale)
    const rawEnergy = typeof energyLevel === "number" ? energyLevel : (typeof energy === "number" ? energy * 2 : 6);
    const finalEnergy = Math.max(1, Math.min(10, rawEnergy));

    // 4. Save the Journal Entry linked to the patient
    const formattedTags = Array.isArray(tags) ? tags.join(", ") : tags || null;

    const entry = await prisma.moodRecord.create({
      data: {
        patientId: patient.id,
        mood: mood.toLowerCase(),
        score: Math.max(1, Math.min(5, score)),
        energyLevel: finalEnergy,
        notes: notes && typeof notes === "string" && notes.trim().length > 0 ? notes.trim() : null,
        tags: formattedTags,
      },
    });

    // 5. If distressed, automatically escalate risk status if currently LOW
    if ((mood === "distressed" || score === 1) && patient.riskStatus === "LOW") {
      await prisma.patient.update({
        where: { id: patient.id },
        data: { riskStatus: "MODERATE" },
      });
    }

    return NextResponse.json({
      success: true,
      patientCode: patient.patientCode,
      patientName: patient.name,
      assignedDoctor: patient.assignedDoctor
        ? {
            id: patient.assignedDoctor.id,
            name: patient.assignedDoctor.name,
            specialization: patient.assignedDoctor.specialization,
            hospital: patient.assignedDoctor.hospital,
          }
        : null,
      entry: {
        id: entry.id,
        timestamp: entry.createdAt.getTime(),
        dateStr: entry.createdAt.toLocaleDateString("en-IN", {
          weekday: "short",
          month: "short",
          day: "numeric",
        }),
        mood: entry.mood,
        score: entry.score,
        energy: Math.round(entry.energyLevel / 2),
        energyLevel: entry.energyLevel,
        tags: entry.tags ? entry.tags.split(",").map((t) => t.trim()) : [],
        notes: entry.notes,
        doctorFeedback: entry.doctorFeedback,
      },
    });
  } catch (error: any) {
    console.error("Error creating journal entry:", error);
    return NextResponse.json(
      { error: "Failed to connect and save journal entry." },
      { status: 500 }
    );
  }
}
