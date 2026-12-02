import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyPatientSessionToken } from "@/lib/auth";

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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      doctorId,
      isAnonymous = true,
      patientAlias,
      contactEmail,
      contactPhone,
      preferredLanguage = "English",
      urgency = "ROUTINE",
      chiefComplaint,
      assessmentType,
      assessmentScore,
      assessmentSeverity,
      q9SelfHarmFlag = false,
      answers,
    } = body;

    if (!chiefComplaint || typeof chiefComplaint !== "string" || chiefComplaint.trim().length < 3) {
      return NextResponse.json(
        { error: "Please provide a brief description of what you are experiencing." },
        { status: 400 }
      );
    }

    // Determine Risk Status based on screening & urgency
    let riskStatus = "LOW";
    if (q9SelfHarmFlag || urgency === "CRISIS") {
      riskStatus = "SEVERE_CRISIS";
    } else if (assessmentSeverity?.toLowerCase().includes("severe")) {
      riskStatus = "HIGH";
    } else if (assessmentSeverity?.toLowerCase().includes("moderate")) {
      riskStatus = "MODERATE";
    }

    // Check if patient is logged in or provided their existing patientCode
    const patientSessionToken = req.cookies.get("patient_session")?.value;
    const sessionPayload = patientSessionToken ? verifyPatientSessionToken(patientSessionToken) : null;

    let patient = null;
    let patientCode = "";
    let displayName = "";

    if (sessionPayload) {
      patient = await prisma.patient.findUnique({ where: { id: sessionPayload.patientId } });
    } else if (body.patientCode) {
      patient = await prisma.patient.findUnique({ where: { patientCode: String(body.patientCode).trim() } });
    }

    if (patient) {
      patientCode = patient.patientCode;
      displayName = isAnonymous
        ? (patientAlias && patientAlias.trim().length > 0 ? patientAlias.trim() : `Anonymous Student #${patientCode.slice(-4)}`)
        : patient.name;

      // Update patient risk status and contact info if provided
      await prisma.patient.update({
        where: { id: patient.id },
        data: {
          riskStatus: (riskStatus === "SEVERE_CRISIS" || patient.riskStatus === "LOW") ? riskStatus : patient.riskStatus,
          contactEmail: !isAnonymous && contactEmail ? contactEmail : patient.contactEmail,
          phone: !isAnonymous && contactPhone ? contactPhone : patient.phone,
          assignedDoctorId: doctorId || patient.assignedDoctorId,
        },
      });
    } else {
      patientCode = await generateUniquePatientCode();
      displayName = patientAlias && patientAlias.trim().length > 0
        ? patientAlias.trim()
        : `Anonymous Student #${patientCode.slice(-4)}`;

      // 1. Create Patient record in clinical database
      patient = await prisma.patient.create({
        data: {
          patientCode,
          name: displayName,
          contactEmail: !isAnonymous && contactEmail ? contactEmail : null,
          phone: !isAnonymous && contactPhone ? contactPhone : null,
          assignedDoctorId: doctorId || null,
          riskStatus,
          clinicalNotes: `Initial consultation request created (${urgency} priority). Chief complaint: ${chiefComplaint.slice(0, 200)}...`,
        },
      });
    }

    // 2. If assessment data was attached, save it to the patient's record for doctor's chart review
    if (assessmentType && typeof assessmentScore === "number") {
      await prisma.assessmentRecord.create({
        data: {
          patientId: patient.id,
          type: assessmentType,
          score: assessmentScore,
          severity: assessmentSeverity || "Screening Attached",
          crisisFlag: riskStatus === "SEVERE_CRISIS" || riskStatus === "HIGH",
          q9Flag: Boolean(q9SelfHarmFlag),
          answers: answers ? JSON.stringify(answers) : null,
          doctorNotes: `Attached from patient intake on ${new Date().toLocaleDateString()}.`,
        },
      });
    }

    // 3. Create the Consultation Request
    const consultation = await prisma.consultationRequest.create({
      data: {
        patientCode,
        patientId: patient.id,
        doctorId: doctorId || null,
        isAnonymous: Boolean(isAnonymous),
        patientAlias: displayName,
        contactEmail: !isAnonymous && contactEmail ? contactEmail : null,
        contactPhone: !isAnonymous && contactPhone ? contactPhone : null,
        preferredLanguage,
        urgency: ["ROUTINE", "URGENT", "CRISIS"].includes(urgency) ? urgency : "ROUTINE",
        chiefComplaint,
        assessmentType: assessmentType || null,
        assessmentScore: typeof assessmentScore === "number" ? assessmentScore : null,
        assessmentSeverity: assessmentSeverity || null,
        q9SelfHarmFlag: Boolean(q9SelfHarmFlag),
        status: "PENDING",
      },
      include: {
        doctor: {
          select: {
            name: true,
            specialization: true,
            hospital: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      consultationId: consultation.id,
      patientCode,
      urgency: consultation.urgency,
      status: consultation.status,
      assignedDoctor: consultation.doctor ? consultation.doctor.name : "Triage Clinical Staff",
      message: "Consultation request securely submitted. Save your Patient Code to check status and join your session.",
    });
  } catch (error: any) {
    console.error("Error creating consultation request:", error);
    return NextResponse.json(
      { error: "Failed to submit consultation request. Please try again or dial 14416 for immediate support." },
      { status: 500 }
    );
  }
}
