import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyPassword, createSessionToken } from "@/lib/auth";
import { GoogleSecurityService } from "@/lib/google-security";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, googleSecurityToken } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "127.0.0.1";

    // 1. Check for Brute-Force lockout
    const lockout = GoogleSecurityService.checkBruteForceLockout(normalizedEmail);
    if (lockout.locked) {
      return NextResponse.json(
        {
          error: `Account temporarily locked due to excessive failed attempts. Please retry in ${lockout.remainingMinutes} minutes or contact system security.`,
          locked: true,
          remainingMinutes: lockout.remainingMinutes,
        },
        { status: 429 }
      );
    }

    // 2. Google Security API verification (reCAPTCHA / Bot & Behavioral Risk check)
    const securityCheck = await GoogleSecurityService.verifySecurityToken(
      googleSecurityToken,
      ip,
      "clinical_portal_login"
    );

    if (!securityCheck.valid) {
      GoogleSecurityService.recordFailedAttempt(normalizedEmail);
      return NextResponse.json(
        {
          error: "Google Security verification failed. High risk or automated activity detected.",
          reasons: securityCheck.reasons,
          riskLevel: securityCheck.riskLevel,
          securityScore: securityCheck.score,
        },
        { status: 403 }
      );
    }

    // 3. Find User
    const user = await prisma.clinicalUser.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || !user.isActive) {
      GoogleSecurityService.recordFailedAttempt(normalizedEmail);
      return NextResponse.json(
        { error: "Invalid credentials or account is deactivated." },
        { status: 401 }
      );
    }

    // 4. Verify Password (constant-time PBKDF2 hash verification)
    const isPasswordValid = verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      GoogleSecurityService.recordFailedAttempt(normalizedEmail);
      return NextResponse.json(
        { error: "Invalid credentials or account is deactivated." },
        { status: 401 }
      );
    }

    // 5. Successful login: Reset failed attempts & update security audit metadata
    GoogleSecurityService.resetFailedAttempts(normalizedEmail);
    await prisma.clinicalUser.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
        securityScore: securityCheck.score,
      },
    });

    // 6. Generate Session Token
    const token = createSessionToken({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      specialization: user.specialization,
      hospital: user.hospital,
    });

    const response = NextResponse.json({
      success: true,
      message: `Welcome, ${user.name}`,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        specialization: user.specialization,
        hospital: user.hospital,
        securityScore: securityCheck.score,
      },
      token,
    });

    // Set HTTP-only secure cookie
    response.cookies.set({
      name: "lunar_session",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 12 * 60 * 60, // 12 hours
    });

    return response;
  } catch (error: any) {
    console.error("Clinical login error:", error);
    return NextResponse.json(
      { error: "Internal authentication error. Please try again." },
      { status: 500 }
    );
  }
}
