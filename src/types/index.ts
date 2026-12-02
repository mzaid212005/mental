export type HelplineCategory =
  | "ALL"
  | "CRISIS"
  | "DEPRESSION"
  | "STUDENT_YOUTH"
  | "GENERAL"
  | "SUBSTANCE_ABUSE"
  | "WOMEN";

export type HelplineScope = "ALL" | "NATIONAL" | "KARNATAKA" | "REGIONAL";

export interface Helpline {
  id: string;
  name: string;
  phoneNumber: string;
  altPhoneNumber?: string | null;
  description: string;
  category: string;
  scope: string;
  operatingHours: string;
  is24x7: boolean;
  languages: string;
  website?: string | null;
  address?: string | null;
  tollFree: boolean;
  verified: boolean;
  verificationBody?: string | null;
  priority: number;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface HelplineFilterState {
  searchQuery: string;
  category: HelplineCategory;
  scope: HelplineScope;
  language: string;
  only24x7: boolean;
  tollFreeOnly: boolean;
}

export type AssessmentType = "PHQ9" | "GAD7";

export type SeverityTier =
  | "Minimal"
  | "Mild"
  | "Moderate"
  | "Moderately Severe"
  | "Severe";

export interface AssessmentQuestion {
  id: number;
  text: string;
  detail?: string;
}

export interface AssessmentSubmission {
  type: AssessmentType;
  answers: Record<number, number>; // questionId -> score (0 to 3)
}

export interface AssessmentResult {
  type: AssessmentType;
  title: string;
  totalScore: number;
  maxScore: number;
  severityTier: SeverityTier;
  colorClass: string;
  interpretation: string;
  recommendations: string[];
  isCrisis: boolean;
  q9Triggered?: boolean;
  recommendedHelplineCategories: string[];
}

export type MoodType = "great" | "good" | "neutral" | "low" | "distressed";

export interface MoodEntry {
  id: string;
  timestamp: number;
  dateStr: string;
  mood: MoodType;
  energy: number; // 1 to 5
  tags: string[];
  notes?: string;
  patientCode?: string;
  isSyncedWithDoctor?: boolean;
  doctorFeedback?: string;
  reviewedAt?: string;
}

export interface GroundingStep {
  step: number;
  sense: string;
  count: number;
  title: string;
  instruction: string;
  helperText: string;
  color: string;
}

export interface MythBuster {
  id: string;
  myth: string;
  fact: string;
  explanation: string;
  category: string;
  order?: number;
}

export interface PsychoEducationResource {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  content: string;
  author?: string | null;
  readTimeMinutes: number;
  tags: string;
  published: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}
