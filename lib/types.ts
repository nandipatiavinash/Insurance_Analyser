// ============================================================
// Core domain types for AI Insurance Advisor
// ============================================================

export interface Policy {
  id: string;
  name: string;
  insurer: string;
  logo_initial: string;
  logo_color: string;
  premium_annual: number;
  sum_insured: number;
  claim_settlement_ratio: number;
  network_hospitals: number;
  waiting_period_years: number;
  co_pay_percent: number;
  room_rent_limit: string;
  maternity_cover: boolean;
  maternity_waiting_years: number | null;
  consumables_cover: boolean;
  restoration_benefit: boolean;
  no_claim_bonus_percent: number;
  pre_existing_disease_waiting_years: number;
  day_care_procedures: number;
  domiciliary_cover: boolean;
  ayush_cover: boolean;
  mental_health_cover: boolean;
  annual_health_checkup: boolean;
  age_range: { min: number; max: number };
  family_floater_available: boolean;
  individual_premium_18_35: number;
  individual_premium_36_50: number;
  individual_premium_51_65: number;
  pros: string[];
  cons: string[];
  best_for: string[];
  hidden_clauses: string[];
  exclusions: string[];
  score_modifiers: {
    family: number;
    young_adult: number;
    diabetic: number;
    senior: number;
    budget_conscious: number;
  };
}

export interface UserProfile {
  age: number;
  gender: "male" | "female" | "other";
  city: string;
  city_tier: "tier1" | "tier2" | "tier3";
  budget_annual: number;
  is_smoker: boolean;
  family_size: number;
  existing_diseases: ExistingDisease[];
  preferred_sum_insured: number;
  maternity_needed: boolean;
  mental_health_needed: boolean;
}

export type ExistingDisease =
  | "diabetes"
  | "hypertension"
  | "heart_disease"
  | "cancer"
  | "kidney_disease"
  | "asthma"
  | "thyroid"
  | "none";

export interface ScoredPolicy {
  policy: Policy;
  score: number;
  score_breakdown: ScoreBreakdown;
  recommendation_level: "highly_recommended" | "recommended" | "consider" | "not_recommended";
  why_recommended: string[];
  why_not_recommended: string[];
  effective_premium: number;
  ai_explanation?: string;
}

export interface ScoreBreakdown {
  budget_fit: number;
  coverage_adequacy: number;
  claims_reliability: number;
  waiting_period_penalty: number;
  feature_match: number;
  network_score: number;
  profile_match: number;
}

export interface RecommendationResult {
  recommended: ScoredPolicy[];
  not_recommended: ScoredPolicy[];
  user_profile: UserProfile;
  total_policies_evaluated: number;
}

export interface CompareSelection {
  policy_ids: string[];
}

export interface PolicyExplanation {
  policy_id: string;
  explanation: string;
  key_benefits: string[];
  key_risks: string[];
  ideal_for: string;
}

// ============================================================
// API types
// ============================================================

export interface RecommendApiRequest {
  user_profile: UserProfile;
}

export interface RecommendApiResponse {
  success: boolean;
  data?: RecommendationResult;
  error?: string;
}

export interface ExplainApiRequest {
  policy_id: string;
  user_profile: UserProfile;
}

export interface ExplainApiResponse {
  success: boolean;
  explanation?: string;
  error?: string;
}

// ============================================================
// UI state types
// ============================================================

export type AppStep = "landing" | "profile" | "recommendations" | "compare";

export interface FilterState {
  max_premium: number;
  min_claim_ratio: number;
  requires_maternity: boolean;
  requires_mental_health: boolean;
  requires_restoration: boolean;
  requires_no_copay: boolean;
}

export const CITY_TIERS: Record<string, "tier1" | "tier2" | "tier3"> = {
  Mumbai: "tier1",
  Delhi: "tier1",
  Bangalore: "tier1",
  Hyderabad: "tier1",
  Chennai: "tier1",
  Kolkata: "tier1",
  Pune: "tier1",
  Ahmedabad: "tier1",
  Jaipur: "tier2",
  Lucknow: "tier2",
  Bhopal: "tier2",
  Indore: "tier2",
  Nagpur: "tier2",
  Visakhapatnam: "tier2",
  Coimbatore: "tier2",
  Patna: "tier2",
  Vadodara: "tier2",
  Surat: "tier2",
};

export const DISEASE_LABELS: Record<ExistingDisease, string> = {
  diabetes: "Diabetes",
  hypertension: "Hypertension / BP",
  heart_disease: "Heart Disease",
  cancer: "Cancer / History",
  kidney_disease: "Kidney Disease",
  asthma: "Asthma",
  thyroid: "Thyroid Condition",
  none: "No existing conditions",
};
