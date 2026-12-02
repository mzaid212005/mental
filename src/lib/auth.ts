import crypto from "crypto";

const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  (process.env.NODE_ENV === "production" ? undefined : "local-development-only-session-secret");
const ITERATIONS = 100000;
const KEY_LEN = 64;
const DIGEST = "sha512";

function getSessionSecret(): string {
  if (!SESSION_SECRET) {
    throw new Error("SESSION_SECRET must be configured in production.");
  }
  return SESSION_SECRET;
}

export interface SessionPayload {
  userId: string;
  email: string;
  role: "ADMIN" | "DOCTOR";
  name: string;
  specialization?: string | null;
  hospital?: string | null;
  exp: number; // Expiration timestamp in ms
}

/**
 * Hash a plain password using PBKDF2 with a randomly generated 16-byte salt
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, ITERATIONS, KEY_LEN, DIGEST).toString("hex");
  return `${salt}:${hash}`;
}

/**
 * Verify a plain password against a stored `salt:hash` string using constant-time comparison
 */
export function verifyPassword(password: string, storedHashWithSalt: string): boolean {
  try {
    const [salt, originalHash] = storedHashWithSalt.split(":");
    if (!salt || !originalHash) return false;

    const hash = crypto.pbkdf2Sync(password, salt, ITERATIONS, KEY_LEN, DIGEST).toString("hex");

    const hashBuffer = Buffer.from(hash, "hex");
    const originalHashBuffer = Buffer.from(originalHash, "hex");

    if (hashBuffer.length !== originalHashBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(hashBuffer, originalHashBuffer);
  } catch (err) {
    return false;
  }
}

/**
 * Create a cryptographically signed session token (HMAC-SHA256)
 */
export function createSessionToken(
  user: {
    id: string;
    email: string;
    role: string;
    name: string;
    specialization?: string | null;
    hospital?: string | null;
  },
  durationHours: number = 12
): string {
  const payload: SessionPayload = {
    userId: user.id,
    email: user.email,
    role: user.role as "ADMIN" | "DOCTOR",
    name: user.name,
    specialization: user.specialization,
    hospital: user.hospital,
    exp: Date.now() + durationHours * 60 * 60 * 1000,
  };

  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadBase64)
    .digest("base64url");

  return `${payloadBase64}.${signature}`;
}

/**
 * Verify and decode an HMAC-signed session token
 */
export function verifySessionToken(token: string): SessionPayload | null {
  const sessionSecret = getSessionSecret();
  try {
    if (!token || !token.includes(".")) return null;

    const [payloadBase64, signature] = token.split(".");
    if (!payloadBase64 || !signature) return null;

    const expectedSignature = crypto
      .createHmac("sha256", sessionSecret)
      .update(payloadBase64)
      .digest("base64url");

    // Timing-safe signature check
    const sigA = Buffer.from(signature);
    const sigB = Buffer.from(expectedSignature);
    if (sigA.length !== sigB.length || !crypto.timingSafeEqual(sigA, sigB)) {
      return null;
    }

    const payloadJson = Buffer.from(payloadBase64, "base64url").toString("utf-8");
    const payload: SessionPayload = JSON.parse(payloadJson);

    // Expiration check
    if (Date.now() > payload.exp) {
      return null;
    }

    return payload;
  } catch (err) {
    return null;
  }
}


// ============================================================================
// PATIENT SESSION MANAGEMENT
// ============================================================================

export interface PatientSessionPayload {
  patientId: string;
  patientCode: string;
  email: string;
  name: string;
  phone?: string | null;
  role: "PATIENT";
  exp: number;
}

/**
 * Create an HMAC-signed session token for a patient
 */
export function createPatientSessionToken(
  patient: {
    id: string;
    patientCode: string;
    email: string;
    name: string;
    phone?: string | null;
  },
  durationHours: number = 24
): string {
  const payload: PatientSessionPayload = {
    patientId: patient.id,
    patientCode: patient.patientCode,
    email: patient.email,
    name: patient.name,
    phone: patient.phone,
    role: "PATIENT",
    exp: Date.now() + durationHours * 60 * 60 * 1000,
  };

  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadBase64)
    .digest("base64url");

  return `${payloadBase64}.${signature}`;
}

/**
 * Verify and decode a patient session token
 */
export function verifyPatientSessionToken(token: string): PatientSessionPayload | null {
  const sessionSecret = getSessionSecret();
  try {
    if (!token || !token.includes(".")) return null;

    const [payloadBase64, signature] = token.split(".");
    if (!payloadBase64 || !signature) return null;

    const expectedSignature = crypto
      .createHmac("sha256", sessionSecret)
      .update(payloadBase64)
      .digest("base64url");

    const sigA = Buffer.from(signature);
    const sigB = Buffer.from(expectedSignature);
    if (sigA.length !== sigB.length || !crypto.timingSafeEqual(sigA, sigB)) {
      return null;
    }

    const payloadJson = Buffer.from(payloadBase64, "base64url").toString("utf-8");
    const payload: PatientSessionPayload = JSON.parse(payloadJson);

    if (Date.now() > payload.exp) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
