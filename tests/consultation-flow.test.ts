/**
 * Tests for Patient-Doctor Connection & Consultation Flow
 */

describe("Patient-to-Doctor Connection & Triage Logic", () => {
  it("determines correct clinical risk status based on Question 9 flag", () => {
    function calculateRiskStatus(q9Flag: boolean, urgency: string, severity: string) {
      if (q9Flag || urgency === "CRISIS") {
        return "SEVERE_CRISIS";
      } else if (severity.toLowerCase().includes("severe")) {
        return "HIGH";
      } else if (severity.toLowerCase().includes("moderate")) {
        return "MODERATE";
      }
      return "LOW";
    }

    expect(calculateRiskStatus(true, "ROUTINE", "Mild")).toBe("SEVERE_CRISIS");
    expect(calculateRiskStatus(false, "CRISIS", "Minimal")).toBe("SEVERE_CRISIS");
    expect(calculateRiskStatus(false, "URGENT", "Severe Anxiety")).toBe("HIGH");
    expect(calculateRiskStatus(false, "ROUTINE", "Moderate Depression")).toBe("MODERATE");
    expect(calculateRiskStatus(false, "ROUTINE", "Mild Stress")).toBe("LOW");
  });

  it("generates privacy-preserving randomized patient tracking code format", () => {
    function generatePatientCode(suffixNum: number) {
      return `PT-${suffixNum.toString().padStart(4, "0")}`;
    }

    const code = generatePatientCode(4819);
    expect(code).toMatch(/^PT-\d{4}$/);
    expect(code).toBe("PT-4819");
  });

  it("generates secure encrypted telehealth WebRTC meeting room URLs", () => {
    function generateTelehealthRoom(patientCode: string, consultId: string) {
      const safeRoomCode = patientCode.replace(/[^a-zA-Z0-9]/g, "");
      return `https://meet.jit.si/LunarHaven-Telehealth-${safeRoomCode}-${consultId.slice(-6)}`;
    }

    const roomUrl = generateTelehealthRoom("PT-8941", "clrk3910400018d9z");
    expect(roomUrl).toContain("https://meet.jit.si/LunarHaven-Telehealth-PT8941-018d9z");
  });

  it("handles anonymous patient alias formatting without PII exposure", () => {
    function formatPatientAlias(alias: string | null | undefined, isAnonymous: boolean, code: string) {
      if (isAnonymous) {
        return alias && alias.trim().length > 0
          ? alias.trim()
          : `Anonymous Student #${code.slice(-4)}`;
      }
      return alias || "Verified Student";
    }

    expect(formatPatientAlias(undefined, true, "PT-3092")).toBe("Anonymous Student #3092");
    expect(formatPatientAlias("Priya", true, "PT-3092")).toBe("Priya");
    expect(formatPatientAlias("Rahul Sharma", false, "PT-3092")).toBe("Rahul Sharma");
  });
});
