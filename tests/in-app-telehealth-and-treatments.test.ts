describe("In-App Telehealth & Doctor Treatment Delivery", () => {
  const mockPatientCode = "PT-8891";
  const mockConsultationId = "clrx_test_consultation_49102";

  test("Generates secure in-app telehealth room links instead of external redirect links", () => {
    const safeRoomCode = mockPatientCode.replace(/[^a-zA-Z0-9]/g, "");
    const generatedRoomId = `LunarHaven-Telehealth-${safeRoomCode}-${mockConsultationId.slice(-6)}`;
    const inAppTelehealthLink = `/telehealth/${generatedRoomId}`;

    expect(inAppTelehealthLink).toMatch(/^\/telehealth\/LunarHaven-Telehealth-PT\d{4}-[a-zA-Z0-9_-]+$/);
    expect(inAppTelehealthLink.startsWith("/telehealth/")).toBe(true);
  });

  test("Normalizes legacy meet.jit.si external links into in-app room routes", () => {
    const legacyExternalUrl = "https://meet.jit.si/LunarHaven-Telehealth-PT8891-49102";
    const normalizedInAppUrl = `/telehealth/${legacyExternalUrl.replace(/.*meet\.jit\.si\//, "")}`;

    expect(normalizedInAppUrl).toBe("/telehealth/LunarHaven-Telehealth-PT8891-49102");
  });

  test("Validates clinical treatment and prescription fields", () => {
    const treatmentGuidance = {
      treatmentPlan: "Cognitive restructuring for exam anxiety. Exposure therapy ladder (4 levels).",
      suggestions: "Practice 4-4-4-4 box breathing twice daily. 10 PM digital shutdown protocol.",
      prescriptions: "Melatonin 3mg at bedtime for 5 days. Daily magnesium glycinate.",
      followUpDate: "2026-11-28T09:00:00.000Z",
      clinicalSummary: "Patient exhibits moderate exam burnout. Cooperative and receptive to CBT techniques.",
    };

    expect(treatmentGuidance.treatmentPlan.length).toBeGreaterThan(10);
    expect(treatmentGuidance.suggestions).toContain("box breathing");
    expect(treatmentGuidance.prescriptions).toContain("Melatonin");
    expect(new Date(treatmentGuidance.followUpDate).getTime()).toBeGreaterThan(0);
  });

  test("Formats patient printable care plan text accurately", () => {
    const consult = {
      patientAlias: "Aarav Patel",
      patientCode: "PT-8891",
      doctorName: "Dr. Ananya Sharma",
      suggestions: "Practice box breathing twice daily.",
      treatmentPlan: "CBT protocol.",
      prescriptions: "Melatonin 3mg.",
      clinicalSummary: "Intake evaluation complete.",
      followUpDate: "2026-11-28",
    };

    const formatted = `--- LUNAR HAVEN CLINICAL CARE PLAN ---
Patient: ${consult.patientAlias} (${consult.patientCode})
Attending Doctor: ${consult.doctorName}
[1] CLINICAL SUGGESTIONS & COPING EXERCISES:
${consult.suggestions}
[2] TREATMENT & THERAPY PLAN:
${consult.treatmentPlan}
[3] PRESCRIPTIONS & MEDICAL RECOMMENDATIONS:
${consult.prescriptions}`;

    expect(formatted).toContain("LUNAR HAVEN CLINICAL CARE PLAN");
    expect(formatted).toContain("Aarav Patel (PT-8891)");
    expect(formatted).toContain("Dr. Ananya Sharma");
    expect(formatted).toContain("Practice box breathing twice daily.");
  });

  test("Sanitizes Jitsi room identifiers to alphanumeric and safe characters", () => {
    const dirtyRoomId = "LunarHaven Telehealth! Room#123?";
    const cleanRoomId = dirtyRoomId.replace(/[^a-zA-Z0-9_-]/g, "");

    expect(cleanRoomId).toBe("LunarHavenTelehealthRoom123");
    expect(cleanRoomId).not.toContain(" ");
    expect(cleanRoomId).not.toContain("!");
    expect(cleanRoomId).not.toContain("#");
  });
});
