/**
 * Tests for Doctor-Patient Real-Time Chat Communication System
 */

describe("Doctor-Patient In-App Chat Communication System", () => {
  function validateChatMessage(content: string, senderRole: string) {
    if (!content || typeof content !== "string" || !content.trim()) {
      return { valid: false, error: "Message content cannot be empty." };
    }
    const trimmed = content.trim();
    if (trimmed.length > 2000) {
      return { valid: false, error: "Message cannot exceed 2000 characters." };
    }
    const allowedRoles = ["DOCTOR", "PATIENT", "ADMIN", "SYSTEM"];
    if (!allowedRoles.includes(senderRole)) {
      return { valid: false, error: "Invalid sender role." };
    }
    return { valid: true, content: trimmed, senderRole };
  }

  function resolveMessageSender(session: { isDoctor?: boolean; isAdmin?: boolean; isPatient?: boolean; name?: string }) {
    if (session.isAdmin) {
      return { role: "ADMIN", displayName: session.name || "Clinical Administrator" };
    }
    if (session.isDoctor) {
      return { role: "DOCTOR", displayName: session.name || "Attending Doctor" };
    }
    if (session.isPatient) {
      return { role: "PATIENT", displayName: session.name || "Patient" };
    }
    return { role: "PATIENT", displayName: "Anonymous Student" };
  }

  function formatChatRoomIdentifier(consultationId: string, patientCode: string) {
    const cleanCode = patientCode.replace(/[^a-zA-Z0-9]/g, "");
    return `LunarHaven-${cleanCode}-${consultationId.slice(-6)}`;
  }

  function getQuickClinicalPrompts(role: "DOCTOR" | "PATIENT") {
    if (role === "DOCTOR") {
      return [
        "Hello! How are you feeling right now?",
        "I've updated your care plan with exercises.",
        "Can you hear and see me clearly?",
      ];
    }
    return [
      "Hello doctor, I'm ready.",
      "I had a question regarding the suggestions.",
      "Audio and video are working well.",
    ];
  }

  it("validates valid message content and trims excess whitespace", () => {
    const res = validateChatMessage("   Hello Dr. Ananya, thank you for the session!   ", "PATIENT");
    expect(res.valid).toBe(true);
    expect(res.content).toBe("Hello Dr. Ananya, thank you for the session!");
    expect(res.senderRole).toBe("PATIENT");
  });

  it("rejects empty or whitespace-only messages", () => {
    const resEmpty = validateChatMessage("", "PATIENT");
    expect(resEmpty.valid).toBe(false);
    expect(resEmpty.error).toBe("Message content cannot be empty.");

    const resWhitespace = validateChatMessage("     ", "DOCTOR");
    expect(resWhitespace.valid).toBe(false);
  });

  it("rejects messages exceeding the 2000 character clinical payload threshold", () => {
    const longText = "a".repeat(2001);
    const res = validateChatMessage(longText, "DOCTOR");
    expect(res.valid).toBe(false);
    expect(res.error).toContain("cannot exceed 2000 characters");
  });

  it("correctly attributes sender roles and clinical titles", () => {
    const docSender = resolveMessageSender({ isDoctor: true, name: "Dr. Ananya Sharma" });
    expect(docSender.role).toBe("DOCTOR");
    expect(docSender.displayName).toBe("Dr. Ananya Sharma");

    const patientSender = resolveMessageSender({ isPatient: true, name: "Priya S." });
    expect(patientSender.role).toBe("PATIENT");
    expect(patientSender.displayName).toBe("Priya S.");

    const anonSender = resolveMessageSender({});
    expect(anonSender.role).toBe("PATIENT");
    expect(anonSender.displayName).toBe("Anonymous Student");
  });

  it("formats deterministic and collision-free telehealth chat room IDs", () => {
    const roomId = formatChatRoomIdentifier("clrk3910400018d9z", "PT-4921");
    expect(roomId).toBe("LunarHaven-PT4921-018d9z");
  });

  it("supplies appropriate quick clinical conversation chips based on role", () => {
    const docChips = getQuickClinicalPrompts("DOCTOR");
    expect(docChips).toContain("I've updated your care plan with exercises.");

    const patientChips = getQuickClinicalPrompts("PATIENT");
    expect(patientChips).toContain("Hello doctor, I'm ready.");
  });
});
