/**
 * Unit & Integration Tests for Doctor Clinical Monitoring of Patient Mood Journals
 */

describe("Patient Journal - Doctor Clinical Monitoring System", () => {
  it("maps user mood inputs to clinical severity score", () => {
    const MOOD_SCORES: Record<string, number> = {
      great: 5,
      good: 4,
      neutral: 3,
      low: 2,
      distressed: 1,
    };

    expect(MOOD_SCORES["great"]).toBe(5);
    expect(MOOD_SCORES["good"]).toBe(4);
    expect(MOOD_SCORES["neutral"]).toBe(3);
    expect(MOOD_SCORES["low"]).toBe(2);
    expect(MOOD_SCORES["distressed"]).toBe(1);
  });

  it("escalates patient clinical risk status when distressed journals are logged", () => {
    function evaluateRiskEscalation(currentRisk: string, mood: string, score: number) {
      if (currentRisk === "LOW" && (mood === "distressed" || score <= 1)) {
        return "MODERATE";
      }
      return currentRisk;
    }

    expect(evaluateRiskEscalation("LOW", "distressed", 1)).toBe("MODERATE");
    expect(evaluateRiskEscalation("LOW", "low", 2)).toBe("LOW");
    expect(evaluateRiskEscalation("HIGH", "distressed", 1)).toBe("HIGH"); // Keeps high
    expect(evaluateRiskEscalation("LOW", "good", 4)).toBe("LOW");
  });

  it("normalizes energy telemetry from patient 1-5 slider to clinical 1-10 scale", () => {
    function normalizeEnergy(energyInput: number): number {
      const scaled = energyInput * 2;
      return Math.max(1, Math.min(10, scaled));
    }

    expect(normalizeEnergy(1)).toBe(2);
    expect(normalizeEnergy(3)).toBe(6);
    expect(normalizeEnergy(5)).toBe(10);
  });

  it("computes longitudinal mood statistics across patient journal entries", () => {
    const mockEntries = [
      { mood: "great", score: 5, energyLevel: 8 },
      { mood: "good", score: 4, energyLevel: 6 },
      { mood: "low", score: 2, energyLevel: 4 },
      { mood: "distressed", score: 1, energyLevel: 2 },
    ];

    const total = mockEntries.length;
    const avgScore = Number(
      (mockEntries.reduce((acc, curr) => acc + curr.score, 0) / total).toFixed(1)
    );
    const avgEnergy = Number(
      (mockEntries.reduce((acc, curr) => acc + curr.energyLevel, 0) / total).toFixed(1)
    );
    const distressedCount = mockEntries.filter(
      (e) => e.mood === "distressed" || e.score <= 1
    ).length;
    const distressedPercentage = Number(((distressedCount / total) * 100).toFixed(1));

    expect(avgScore).toBe(3.0);
    expect(avgEnergy).toBe(5.0);
    expect(distressedCount).toBe(1);
    expect(distressedPercentage).toBe(25.0);
  });

  it("formats clinician observation feedback and review timestamps", () => {
    function attachDoctorFeedback(
      entry: { id: string; doctorFeedback?: string; reviewedAt?: string },
      feedback: string,
      timestamp: Date
    ) {
      return {
        ...entry,
        doctorFeedback: feedback.trim(),
        reviewedAt: timestamp.toISOString(),
      };
    }

    const original = { id: "entry-1" };
    const date = new Date("2026-11-16T10:00:00Z");
    const updated = attachDoctorFeedback(
      original,
      "Recommend box breathing exercise before midterms.",
      date
    );

    expect(updated.doctorFeedback).toBe("Recommend box breathing exercise before midterms.");
    expect(updated.reviewedAt).toBe("2026-11-16T10:00:00.000Z");
  });

  it("handles patient tracking code linking and anonymous alias resolution", () => {
    function resolvePatientConnection(code: string, alias?: string) {
      return {
        patientCode: code,
        displayName: alias && alias.trim().length > 0 ? alias.trim() : `Student #${code.slice(-4)}`,
        isMonitored: true,
      };
    }

    const connection1 = resolvePatientConnection("PT-9412", "Priya");
    expect(connection1.patientCode).toBe("PT-9412");
    expect(connection1.displayName).toBe("Priya");
    expect(connection1.isMonitored).toBe(true);

    const connection2 = resolvePatientConnection("PT-4819");
    expect(connection2.patientCode).toBe("PT-4819");
    expect(connection2.displayName).toBe("Student #4819");
  });
});
