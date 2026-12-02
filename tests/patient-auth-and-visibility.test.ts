import {
  hashPassword,
  verifyPassword,
  createPatientSessionToken,
  verifyPatientSessionToken,
} from "@/lib/auth";

describe("Patient Authentication & Session Security", () => {
  const mockPatient = {
    id: "pat_test_123",
    patientCode: "PT-7788",
    email: "priya.sharma@example.com",
    name: "Priya Sharma",
    phone: "+91 98765 43210",
  };

  test("Patient password hashing and verification with PBKDF2-SHA512", () => {
    const plain = "PatientSecretPass@2026";
    const hash = hashPassword(plain);

    expect(hash).toContain(":");
    expect(verifyPassword(plain, hash)).toBe(true);
    expect(verifyPassword("WrongPassword", hash)).toBe(false);
  });

  test("Create and verify patient HMAC-SHA256 session token", () => {
    const token = createPatientSessionToken(mockPatient, 24);
    expect(typeof token).toBe("string");
    expect(token).toContain(".");

    const decoded = verifyPatientSessionToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.patientId).toBe(mockPatient.id);
    expect(decoded?.patientCode).toBe(mockPatient.patientCode);
    expect(decoded?.email).toBe(mockPatient.email);
    expect(decoded?.name).toBe(mockPatient.name);
    expect(decoded?.phone).toBe(mockPatient.phone);
    expect(decoded?.role).toBe("PATIENT");
  });

  test("Rejects malformed or tampered patient tokens", () => {
    const token = createPatientSessionToken(mockPatient);
    const tampered = token.slice(0, -6) + "xxxxxx";
    expect(verifyPatientSessionToken(tampered)).toBeNull();
    expect(verifyPatientSessionToken("invalid-string")).toBeNull();
    expect(verifyPatientSessionToken("")).toBeNull();
  });

  test("Rejects expired patient tokens", () => {
    // Negative duration creates expired token
    const expiredToken = createPatientSessionToken(mockPatient, -1);
    expect(verifyPatientSessionToken(expiredToken)).toBeNull();
  });

  test("Ensures patient contact details format matches clinical monitoring standards", () => {
    expect(mockPatient.phone).toMatch(/^\+?[0-9\s-]+$/);
    expect(mockPatient.patientCode).toMatch(/^PT-\d{4}$/);
    expect(mockPatient.name.trim().length).toBeGreaterThanOrEqual(2);
  });
});
