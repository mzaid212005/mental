import { AssessmentQuestion, AssessmentResult, AssessmentSubmission, SeverityTier } from "@/types";

export const ASSESSMENT_OPTIONS = [
  { label: "Not at all", score: 0 },
  { label: "Several days", score: 1 },
  { label: "More than half the days", score: 2 },
  { label: "Nearly every day", score: 3 },
];

export const PHQ9_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 1,
    text: "Little interest or pleasure in doing things",
    detail: "Loss of motivation or enjoyment in hobbies, social interactions, or routine activities.",
  },
  {
    id: 2,
    text: "Feeling down, depressed, or hopeless",
    detail: "Persistent sadness, emptiness, or discouragement about your future.",
  },
  {
    id: 3,
    text: "Trouble falling or staying asleep, or sleeping too much",
    detail: "Insomnia, waking in the middle of the night, or excessive daytime sleeping.",
  },
  {
    id: 4,
    text: "Feeling tired or having little energy",
    detail: "Physical lethargy, exhaustion, or struggle to complete ordinary daily tasks.",
  },
  {
    id: 5,
    text: "Poor appetite or overeating",
    detail: "Noticeable changes in your eating habits, unintended weight changes, or stress snacking.",
  },
  {
    id: 6,
    text: "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
    detail: "Excessive guilt, harsh self-criticism, or feeling inadequate.",
  },
  {
    id: 7,
    text: "Trouble concentrating on things, such as reading textbooks or coding assignments",
    detail: "Brain fog, wandering attention during lectures, or difficulty focusing on exams.",
  },
  {
    id: 8,
    text: "Moving or speaking so slowly that other people could have noticed? Or the opposite — being fidgety/restless",
    detail: "Psychomotor slowing or physical agitation, pacing, or restlessness.",
  },
  {
    id: 9,
    text: "Thoughts that you would be better off dead, or thoughts of hurting yourself in some way",
    detail: "Any passive or active thoughts regarding self-harm, ending life, or feeling like a burden.",
  },
];

export const GAD7_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 1,
    text: "Feeling nervous, anxious, or on edge",
    detail: "Persistent inner tension, dread, or jittery sensation.",
  },
  {
    id: 2,
    text: "Not being able to stop or control worrying",
    detail: "Mind uncontrollably looping through catastrophic scenarios or uncertainties.",
  },
  {
    id: 3,
    text: "Worrying too much about different things",
    detail: "Excessive anxiety encompassing exams, future careers, relationships, and health.",
  },
  {
    id: 4,
    text: "Trouble relaxing",
    detail: "Inability to wind down even during breaks, resting hours, or weekends.",
  },
  {
    id: 5,
    text: "Being so restless that it is hard to sit still",
    detail: "Physical urge to constantly pace, fidget, or move.",
  },
  {
    id: 6,
    text: "Becoming easily annoyed or irritable",
    detail: "Short temper, snapping at friends/roommates, or low threshold for frustration.",
  },
  {
    id: 7,
    text: "Feeling afraid, as if something awful might happen",
    detail: "A looming sense of impending disaster, sudden panic spikes, or vulnerability.",
  },
];

export function calculatePHQ9Score(answers: Record<number, number>): AssessmentResult {
  let totalScore = 0;
  let q9Score = answers[9] ?? 0;

  for (let i = 1; i <= 9; i++) {
    totalScore += answers[i] ?? 0;
  }

  const q9Triggered = q9Score > 0;
  const isSevereScore = totalScore >= 15;
  const isCrisis = q9Triggered || isSevereScore;

  let severityTier: SeverityTier = "Minimal";
  let colorClass = "text-emerald-600 bg-emerald-50 border-emerald-200";
  let interpretation = "";
  let recommendations: string[] = [];

  if (totalScore <= 4) {
    severityTier = "Minimal";
    colorClass = "text-emerald-700 bg-emerald-50 border-emerald-200";
    interpretation = "Your score suggests minimal to no clinical depressive symptoms at this time.";
    recommendations = [
      "Maintain regular sleep, exercise, and balanced nutrition routines.",
      "Practice preventive mental wellness techniques such as daily box breathing.",
      "Check in with your mood journal weekly to track your baseline resilience.",
    ];
  } else if (totalScore <= 9) {
    severityTier = "Mild";
    colorClass = "text-cyan-700 bg-cyan-50 border-cyan-200";
    interpretation = "Your responses indicate mild depressive symptoms. You may be experiencing temporary academic fatigue or situational stress.";
    recommendations = [
      "Identify situational stressors (e.g. upcoming deadlines, assignment load) and practice time-boxing.",
      "Reach out to trusted friends, family, or campus mentors for emotional connection.",
      "Utilize our 5-4-3-2-1 grounding exercises when feelings of low energy arise.",
      "Re-evaluate in 2 weeks if symptoms persist or intensify.",
    ];
  } else if (totalScore <= 14) {
    severityTier = "Moderate";
    colorClass = "text-amber-700 bg-amber-50 border-amber-200";
    interpretation = "Your responses suggest moderate depressive symptoms that may be interfering with your academic productivity, concentration, and daily well-being.";
    recommendations = [
      "We strongly recommend consulting a campus counselor or speaking with a mental health professional.",
      "Consider contacting a free, confidential counseling line like Tele-MANAS (14416) or NIMHANS (080-46110007).",
      "Break down heavy academic tasks into micro-steps to reduce cognitive overload.",
      "Establish healthy sleep hygiene protocols and avoid relying on late-night cramming.",
    ];
  } else if (totalScore <= 19) {
    severityTier = "Moderately Severe";
    colorClass = "text-orange-700 bg-orange-50 border-orange-200";
    interpretation = "Your responses reflect moderately severe depressive symptoms. Professional clinical evaluation and structured therapeutic intervention are strongly advised.";
    recommendations = [
      "Schedule a clinical evaluation with a qualified psychiatrist or clinical psychologist.",
      "Connect immediately with Tele-MANAS (14416) or the KIRAN helpline (1800-599-0019) for supportive guidance.",
      "Confide in a close friend, roommate, or family member who can accompany you in seeking care.",
      "Take time off from non-essential pressures to focus on your emotional stabilization.",
    ];
  } else {
    severityTier = "Severe";
    colorClass = "text-crisis-700 bg-crisis-50 border-crisis-200";
    interpretation = "Your score indicates severe depressive symptoms that require immediate clinical attention and safety support.";
    recommendations = [
      "Immediate professional psychiatric or clinical psychological evaluation is critically indicated.",
      "Call Tele-MANAS (14416) or KIRAN (1800-599-0019) right now for 24/7 confidential crisis support.",
      "Do not stay alone if feeling overwhelmed; reach out to family, friends, or campus emergency staff.",
    ];
  }

  // If question 9 was answered positively, overwrite recommendations with urgent crisis safety advisory
  if (q9Triggered) {
    interpretation = "Urgent: You flagged experiencing thoughts of self-harm or hurting yourself. Your safety and life are immensely valuable, and immediate compassionate support is available right now.";
    recommendations = [
      "Connect with a 24/7 crisis counselor right now via Tele-MANAS (Dial 14416 / 1800-891-4416) or KIRAN (1800-599-0019).",
      "If you are in immediate danger of acting on self-harm thoughts, please call 112 or visit the nearest hospital emergency department.",
      "Please stay in the company of a trusted friend, family member, or residential advisor.",
    ];
  }

  return {
    type: "PHQ9",
    title: "PHQ-9 Depression Screening",
    totalScore,
    maxScore: 27,
    severityTier,
    colorClass,
    interpretation,
    recommendations,
    isCrisis,
    q9Triggered,
    recommendedHelplineCategories: isCrisis
      ? ["CRISIS", "DEPRESSION", "STUDENT_YOUTH"]
      : ["DEPRESSION", "STUDENT_YOUTH", "GENERAL"],
  };
}

export function calculateGAD7Score(answers: Record<number, number>): AssessmentResult {
  let totalScore = 0;

  for (let i = 1; i <= 7; i++) {
    totalScore += answers[i] ?? 0;
  }

  const isSevereScore = totalScore >= 15;
  const isCrisis = isSevereScore;

  let severityTier: SeverityTier = "Minimal";
  let colorClass = "text-emerald-700 bg-emerald-50 border-emerald-200";
  let interpretation = "";
  let recommendations: string[] = [];

  if (totalScore <= 4) {
    severityTier = "Minimal";
    colorClass = "text-emerald-700 bg-emerald-50 border-emerald-200";
    interpretation = "Your responses indicate minimal to no generalized anxiety symptoms.";
    recommendations = [
      "Keep practicing everyday stress-relief routines, such as box breathing and nature walks.",
      "Ensure healthy digital boundaries during study hours to prevent cognitive overload.",
    ];
  } else if (totalScore <= 9) {
    severityTier = "Mild";
    colorClass = "text-cyan-700 bg-cyan-50 border-cyan-200";
    interpretation = "Your responses indicate mild anxiety. You may be feeling situational nervousness related to exams, interviews, or project deadlines.";
    recommendations = [
      "Use our interactive Guided Box Breathing and 5-4-3-2-1 Grounding tools before high-stress events.",
      "Reduce caffeine and energy drink intake, especially after 4:00 PM.",
      "Practice progressive muscle relaxation before bed.",
    ];
  } else if (totalScore <= 14) {
    severityTier = "Moderate";
    colorClass = "text-amber-700 bg-amber-50 border-amber-200";
    interpretation = "Your score reflects moderate anxiety. Persistent worries may be noticeably disrupting your concentration, sleep, and physical comfort.";
    recommendations = [
      "We recommend consulting with a mental health professional or university student counselor.",
      "Consider calling Tele-MANAS (14416) or NIMHANS (080-46110007) for guidance on anxiety coping strategies.",
      "Limit doom-scrolling and news consumption when feeling heightened anxious arousal.",
      "Incorporate daily physical activity or aerobic exercise to metabolize excess stress cortisol.",
    ];
  } else {
    severityTier = "Severe";
    colorClass = "text-crisis-700 bg-crisis-50 border-crisis-200";
    interpretation = "Your score reflects severe generalized anxiety symptoms. Panic sensations, physical agitation, or constant fear may be severely overwhelming.";
    recommendations = [
      "Prompt clinical evaluation by a licensed psychiatrist or psychologist is strongly recommended.",
      "Speak directly with trained counselors right now on Tele-MANAS (14416) or Vandrevala Foundation (9999 666 555).",
      "Practice grounding exercises immediately to steady your heart rate and regulate hyperventilation.",
      "Reach out to someone you trust so you don't carry this intense anxiety alone.",
    ];
  }

  return {
    type: "GAD7",
    title: "GAD-7 Anxiety Screening",
    totalScore,
    maxScore: 21,
    severityTier,
    colorClass,
    interpretation,
    recommendations,
    isCrisis,
    recommendedHelplineCategories: isCrisis
      ? ["CRISIS", "STUDENT_YOUTH", "GENERAL"]
      : ["STUDENT_YOUTH", "GENERAL"],
  };
}

export function evaluateAssessment(submission: AssessmentSubmission): AssessmentResult {
  if (submission.type === "PHQ9") {
    return calculatePHQ9Score(submission.answers);
  } else if (submission.type === "GAD7") {
    return calculateGAD7Score(submission.answers);
  }
  throw new Error(`Unsupported assessment type: ${submission.type}`);
}
