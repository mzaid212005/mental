import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyPassword, createPatientSessionToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const patient = await prisma.patient.findFirst({
      where: { contactEmail: normalizedEmail, isRegistered: true },
    });

    if (!patient || !patient.passwordHash) {
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 }
      );
    }

    const isValid = verifyPassword(password, patient.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 }
      );
    }

    await prisma.patient.update({
      where: { id: patient.id },
      data: { lastLoginAt: new Date() },
    });

    const token = createPatientSessionToken({
      id: patient.id,
      patientCode: patient.patientCode,
      email: patient.contactEmail!,
      name: patient.name,
      phone: patient.phone,
    });

    const response = NextResponse.json({
      success: true,
      message: `Welcome back, ${patient.name}!`,
      patient: {
        id: patient.id,
        patientCode: patient.patientCode,
        name: patient.name,
        email: patient.contactEmail,
        phone: patient.phone,
      },
      token,
    });

    response.cookies.set({
      name: "patient_session",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    console.error("Patient login error:", error);
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
