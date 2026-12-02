import {
  calculatePHQ9Score,
  calculateGAD7Score,
  evaluateAssessment,
} from "@/lib/assessment-engine";

describe("Clinical Assessment Scoring Engine", () => {
  describe("PHQ-9 (Depression Screening)", () => {
    test("calculates Minimal depression for low scores (0-4)", () => {
      const answers = { 1: 0, 2: 1, 3: 0, 4: 1, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
      const result = calculatePHQ9Score(answers);

      expect(result.totalScore).toBe(2);
      expect(result.severityTier).toBe("Minimal");
      expect(result.isCrisis).toBe(false);
      expect(result.q9Triggered).toBe(false);
    });

    test("calculates Mild depression for scores 5-9", () => {
      const answers = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 0, 9: 0 };
      const result = calculatePHQ9Score(answers);

      expect(result.totalScore).toBe(7);
      expect(result.severityTier).toBe("Mild");
      expect(result.isCrisis).toBe(false);
      expect(result.q9Triggered).toBe(false);
    });

    test("calculates Moderate depression for scores 10-14", () => {
      const answers = { 1: 2, 2: 2, 3: 1, 4: 2, 5: 1, 6: 2, 7: 1, 8: 1, 9: 0 };
      const result = calculatePHQ9Score(answers);

      expect(result.totalScore).toBe(12);
      expect(result.severityTier).toBe("Moderate");
      expect(result.isCrisis).toBe(false);
    });

    test("calculates Moderately Severe depression for scores 15-19 and flags crisis", () => {
      const answers = { 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2, 9: 0 };
      const result = calculatePHQ9Score(answers);

      expect(result.totalScore).toBe(16);
      expect(result.severityTier).toBe("Moderately Severe");
      expect(result.isCrisis).toBe(true); // >= 15 triggers crisis referral
    });

    test("calculates Severe depression for scores 20-27", () => {
      const answers = { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 2, 9: 0 };
      const result = calculatePHQ9Score(answers);

      expect(result.totalScore).toBe(23);
      expect(result.severityTier).toBe("Severe");
      expect(result.isCrisis).toBe(true);
    });

    test("CRITICAL: Question 9 (Self-harm ideation) immediately escalates to crisis even with low total score", () => {
      // Question 9 has a score of 1 (Several days), all other questions 0
      const answers = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 1 };
      const result = calculatePHQ9Score(answers);

      expect(result.totalScore).toBe(1);
      expect(result.q9Triggered).toBe(true);
      expect(result.isCrisis).toBe(true);
      expect(result.interpretation).toContain("Urgent");
      expect(result.recommendations.some((r) => r.includes("Tele-MANAS"))).toBe(true);
    });
  });

  describe("GAD-7 (Anxiety Screening)", () => {
    test("calculates Minimal anxiety for scores 0-4", () => {
      const answers = { 1: 0, 2: 1, 3: 0, 4: 0, 5: 1, 6: 0, 7: 0 };
      const result = calculateGAD7Score(answers);

      expect(result.totalScore).toBe(2);
      expect(result.severityTier).toBe("Minimal");
      expect(result.isCrisis).toBe(false);
    });

    test("calculates Mild anxiety for scores 5-9", () => {
      const answers = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 0 };
      const result = calculateGAD7Score(answers);

      expect(result.totalScore).toBe(6);
      expect(result.severityTier).toBe("Mild");
      expect(result.isCrisis).toBe(false);
    });

    test("calculates Moderate anxiety for scores 10-14", () => {
      const answers = { 1: 2, 2: 2, 3: 2, 4: 1, 5: 2, 6: 1, 7: 1 };
      const result = calculateGAD7Score(answers);

      expect(result.totalScore).toBe(11);
      expect(result.severityTier).toBe("Moderate");
      expect(result.isCrisis).toBe(false);
    });

    test("calculates Severe anxiety and flags crisis for scores >= 15", () => {
      const answers = { 1: 3, 2: 3, 3: 3, 4: 2, 5: 2, 6: 2, 7: 2 };
      const result = calculateGAD7Score(answers);

      expect(result.totalScore).toBe(17);
      expect(result.severityTier).toBe("Severe");
      expect(result.isCrisis).toBe(true);
    });
  });

  describe("evaluateAssessment dispatcher", () => {
    test("dispatches PHQ9 correctly", () => {
      const res = evaluateAssessment({
        type: "PHQ9",
        answers: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1 },
      });
      expect(res.type).toBe("PHQ9");
      expect(res.isCrisis).toBe(true);
    });

    test("dispatches GAD7 correctly", () => {
      const res = evaluateAssessment({
        type: "GAD7",
        answers: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 },
      });
      expect(res.type).toBe("GAD7");
      expect(res.severityTier).toBe("Minimal");
    });
  });
});
