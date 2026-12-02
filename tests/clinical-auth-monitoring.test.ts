import { hashPassword, verifyPassword, createSessionToken, verifySessionToken } from "../src/lib/auth";
import { GoogleSecurityService } from "../src/lib/google-security";

describe("Clinical Doctor & Admin Security System", () => {
  describe("Password Hashing & PBKDF2 Verification", () => {
    it("should correctly hash and verify valid doctor passwords", () => {
      const rawPassword = "DoctorSecurePass2026!";
      const hashWithSalt = hashPassword(rawPassword);

      expect(hashWithSalt).toContain(":");
      expect(verifyPassword(rawPassword, hashWithSalt)).toBe(true);
    });

    it("should reject incorrect passwords", () => {
      const rawPassword = "CorrectDoctorPass@123";
      const hashWithSalt = hashPassword(rawPassword);

      expect(verifyPassword("WrongPassword123", hashWithSalt)).toBe(false);
    });

    it("should safely handle malformed or corrupted hashes without crashing", () => {
      expect(verifyPassword("password", "invalid_hash_without_salt")).toBe(false);
      expect(verifyPassword("password", "")).toBe(false);
    });
  });

  describe("Cryptographic Session Tokens (HMAC-SHA256)", () => {
    it("should issue and decode valid doctor session tokens", () => {
      const user = {
        id: "doc-123",
        email: "doctor.test@lunarhaven.org",
        role: "DOCTOR" as const,
        name: "Dr. Test Psychiatrist",
        specialization: "Clinical Psychiatry",
        hospital: "NIMHANS",
      };

      const token = createSessionToken(user, 2);
      expect(typeof token).toBe("string");
      expect(token).toContain(".");

      const verified = verifySessionToken(token);
      expect(verified).not.toBeNull();
      expect(verified?.userId).toBe("doc-123");
      expect(verified?.email).toBe("doctor.test@lunarhaven.org");
      expect(verified?.role).toBe("DOCTOR");
    });

    it("should reject tampered token signatures", () => {
      const user = {
        id: "doc-456",
        email: "doctor.tampered@lunarhaven.org",
        role: "DOCTOR" as const,
        name: "Dr. Tamper",
      };

      const validToken = createSessionToken(user, 2);
      const [payload, sig] = validToken.split(".");
      const tamperedToken = `${payload}.tampered_signature_xyz`;

      expect(verifySessionToken(tamperedToken)).toBeNull();
    });
  });

  describe("Google Security API & Threat Assessment", () => {
    it("should verify valid development and production tokens with high confidence score", async () => {
      const assessment = await GoogleSecurityService.verifySecurityToken("g_sec_test_valid_token", "127.0.0.1", "doctor_login");
      expect(assessment.valid).toBe(true);
      expect(assessment.score).toBeGreaterThanOrEqual(0.7);
      expect(assessment.riskLevel).toBe("LOW");
    });

    it("should enforce brute force lockout after 5 consecutive failed attempts", () => {
      const testEmail = "attacker@suspicious.org";
      GoogleSecurityService.resetFailedAttempts(testEmail);

      // 4 attempts - not locked yet
      for (let i = 0; i < 4; i++) {
        GoogleSecurityService.recordFailedAttempt(testEmail);
      }
      expect(GoogleSecurityService.checkBruteForceLockout(testEmail).locked).toBe(false);

      // 5th attempt - lockout triggered
      GoogleSecurityService.recordFailedAttempt(testEmail);
      const status = GoogleSecurityService.checkBruteForceLockout(testEmail);
      expect(status.locked).toBe(true);
      expect(status.remainingMinutes).toBeGreaterThan(0);

      // Reset
      GoogleSecurityService.resetFailedAttempts(testEmail);
      expect(GoogleSecurityService.checkBruteForceLockout(testEmail).locked).toBe(false);
    });
  });
});
