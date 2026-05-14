import type {
  Policy,
  UserProfile,
  ScoredPolicy,
  RecommendationResult,
  ScoreBreakdown,
  ExistingDisease,
} from "./types";

// ============================================================
// RECOMMENDATION ENGINE
// Deterministic, rule-based scoring — AI only explains results
// ============================================================

/**
 * Get age-appropriate premium for a user's age band
 */
function getEffectivePremium(policy: Policy, age: number, familySize: number): number {
  let base: number;
  if (age <= 35) base = policy.individual_premium_18_35;
  else if (age <= 50) base = policy.individual_premium_36_50;
  else base = policy.individual_premium_51_65;

  // Family floater multiplier (rough approximation)
  if (familySize > 1 && policy.family_floater_available) {
    const familyMultiplier =
      familySize === 2 ? 1.6
      : familySize === 3 ? 1.9
      : familySize === 4 ? 2.1
      : 2.3;
    return Math.round(base * familyMultiplier);
  }
  return base;
}

/**
 * Score budget fit: how well the premium fits within user's budget
 */
function scoreBudgetFit(effectivePremium: number, budget: number): number {
  if (effectivePremium > budget) return 0; // Over budget
  const ratio = effectivePremium / budget;
  if (ratio <= 0.5) return 8; // Well under budget
  if (ratio <= 0.7) return 10; // Good fit
  if (ratio <= 0.85) return 9; // Slightly under
  return 7; // At budget limit
}

/**
 * Score coverage adequacy: sum insured vs expected medical costs
 */
function scoreCoverageAdequacy(
  policy: Policy,
  userProfile: UserProfile
): number {
  const { preferred_sum_insured, city_tier, existing_diseases } = userProfile;
  let score = 0;

  // Base: how close SI is to preferred
  const ratio = policy.sum_insured / preferred_sum_insured;
  if (ratio >= 1.5) score += 10;
  else if (ratio >= 1.0) score += 9;
  else if (ratio >= 0.8) score += 6;
  else if (ratio >= 0.6) score += 3;
  else score += 0;

  // City tier adjustment (tier 1 = higher medical costs)
  if (city_tier === "tier1" && policy.sum_insured < 500000) score -= 3;
  if (city_tier === "tier1" && policy.sum_insured >= 1000000) score += 2;

  // People with pre-existing diseases need higher coverage
  const hasSeriousCondition = existing_diseases.some((d) =>
    ["heart_disease", "cancer", "kidney_disease"].includes(d)
  );
  if (hasSeriousCondition && policy.sum_insured < 1000000) score -= 2;
  if (hasSeriousCondition && policy.sum_insured >= 1000000) score += 2;

  return Math.max(0, Math.min(10, score));
}

/**
 * Score claim reliability: CSR-based score
 */
function scoreClaimsReliability(claimSettlementRatio: number): number {
  if (claimSettlementRatio >= 93) return 10;
  if (claimSettlementRatio >= 91) return 9;
  if (claimSettlementRatio >= 89) return 7;
  if (claimSettlementRatio >= 87) return 5;
  if (claimSettlementRatio >= 85) return 3;
  return 1;
}

/**
 * Penalty for long waiting periods (critical for users with existing diseases)
 */
function scoreWaitingPeriod(
  policy: Policy,
  existingDiseases: ExistingDisease[]
): number {
  const hasPreExisting = existingDiseases.some((d) => d !== "none");
  const pedWait = policy.pre_existing_disease_waiting_years;

  if (!hasPreExisting) {
    // Waiting period less critical — standard scoring
    if (pedWait <= 2) return 10;
    if (pedWait === 3) return 7;
    return 5;
  } else {
    // PED critical — penalise heavily for long waits
    if (pedWait <= 1) return 10;
    if (pedWait === 2) return 7;
    if (pedWait === 3) return 3;
    if (pedWait >= 4) return 0;
    return 5;
  }
}

/**
 * Score feature match against user's specific needs
 */
function scoreFeatureMatch(policy: Policy, userProfile: UserProfile): number {
  let score = 0;
  const maxScore = 10;

  // Maternity
  if (userProfile.maternity_needed) {
    if (policy.maternity_cover) {
      score += 3;
      // Penalise long maternity waiting
      if ((policy.maternity_waiting_years ?? 99) > 2) score -= 1;
      if ((policy.maternity_waiting_years ?? 99) >= 6) score -= 2;
    } else {
      score -= 3;
    }
  }

  // Mental health
  if (userProfile.mental_health_needed) {
    if (policy.mental_health_cover) score += 2;
    else score -= 2;
  }

  // Family size
  if (userProfile.family_size > 1) {
    if (policy.family_floater_available) score += 2;
    if (policy.restoration_benefit) score += 1;
  }

  // No co-pay preference for seniors (always beneficial)
  if (userProfile.age > 55 && policy.co_pay_percent > 0) score -= 3;
  if (userProfile.age <= 40 && policy.co_pay_percent === 0) score += 1;

  // Consumables cover
  if (policy.consumables_cover) score += 1;

  // Restoration for families
  if (policy.restoration_benefit && userProfile.family_size >= 2) score += 1;

  // No room rent cap preferred
  if (policy.room_rent_limit === "No limit") score += 1;

  return Math.max(0, Math.min(maxScore, score));
}

/**
 * Hospital network score (more = better, especially for tier 1 cities)
 */
function scoreNetworkCoverage(networkHospitals: number, cityTier: string): number {
  if (cityTier === "tier3") {
    // PSU networks often better in Tier 3
    if (networkHospitals >= 10000) return 10;
    if (networkHospitals >= 6000) return 8;
    return 6;
  }
  if (networkHospitals >= 15000) return 10;
  if (networkHospitals >= 12000) return 9;
  if (networkHospitals >= 10000) return 7;
  if (networkHospitals >= 8000) return 5;
  return 3;
}

/**
 * Profile match using the policy's own score_modifiers
 */
function scoreProfileMatch(policy: Policy, userProfile: UserProfile): number {
  let raw = 0;
  const { age, is_smoker, family_size, existing_diseases } = userProfile;

  // Family modifier
  if (family_size > 1) raw += policy.score_modifiers.family;

  // Age modifier
  if (age <= 35) raw += policy.score_modifiers.young_adult;
  if (age > 60) raw += policy.score_modifiers.senior;

  // Disease modifiers
  if (existing_diseases.includes("diabetes")) raw += policy.score_modifiers.diabetic;

  // Budget modifier (check if this policy is budget-friendly)
  const isBudgetConscious = userProfile.budget_annual <= 15000;
  if (isBudgetConscious) raw += policy.score_modifiers.budget_conscious;

  // Smoker penalty (most insurers charge higher or have exclusions)
  if (is_smoker) raw -= 3;

  // Normalise to 0–10
  return Math.max(0, Math.min(10, 5 + raw / 5));
}

/**
 * Generate human-readable reasons WHY this policy was recommended or not
 */
function buildReasons(
  policy: Policy,
  scored: ScoreBreakdown,
  userProfile: UserProfile,
  effectivePremium: number
): { why: string[]; why_not: string[] } {
  const why: string[] = [];
  const why_not: string[] = [];

  // Budget
  if (effectivePremium <= userProfile.budget_annual) {
    const savingsPct = Math.round(
      ((userProfile.budget_annual - effectivePremium) / userProfile.budget_annual) * 100
    );
    if (savingsPct > 20) why.push(`Well within your budget — saves ₹${(userProfile.budget_annual - effectivePremium).toLocaleString()} vs your limit`);
    else why.push(`Fits comfortably within your ₹${userProfile.budget_annual.toLocaleString()} budget`);
  } else {
    why_not.push(`Exceeds your budget by ₹${(effectivePremium - userProfile.budget_annual).toLocaleString()} per year`);
  }

  // Claim settlement
  if (policy.claim_settlement_ratio >= 91) why.push(`High claim settlement ratio (${policy.claim_settlement_ratio}%) — reliable payouts`);
  if (policy.claim_settlement_ratio < 86) why_not.push(`Below-average claim settlement ratio (${policy.claim_settlement_ratio}%) — 1 in ${Math.round(100 / (100 - policy.claim_settlement_ratio))} claims may be rejected`);

  // Co-pay
  if (policy.co_pay_percent === 0) why.push("No co-pay — insurer covers 100% of approved claims");
  if (policy.co_pay_percent > 0) why_not.push(`${policy.co_pay_percent}% co-pay applies — on a ₹5L claim, you pay ₹${(500000 * policy.co_pay_percent / 100).toLocaleString()} out-of-pocket`);

  // Room rent
  if (policy.room_rent_limit === "No limit") why.push("No room rent cap — avoids proportionate deduction trap");
  if (policy.room_rent_limit !== "No limit") why_not.push(`Room rent cap (${policy.room_rent_limit}) triggers proportionate deduction on ALL hospital charges`);

  // PED waiting
  const hasPED = userProfile.existing_diseases.some((d) => d !== "none");
  if (hasPED) {
    if (policy.pre_existing_disease_waiting_years <= 2) why.push(`Short ${policy.pre_existing_disease_waiting_years}-year waiting period for your pre-existing condition`);
    if (policy.pre_existing_disease_waiting_years >= 4) why_not.push(`Very long ${policy.pre_existing_disease_waiting_years}-year waiting period before your pre-existing condition is covered`);
  }

  // Maternity
  if (userProfile.maternity_needed) {
    if (policy.maternity_cover && (policy.maternity_waiting_years ?? 0) <= 2) why.push(`Maternity cover with manageable ${policy.maternity_waiting_years}-year wait`);
    if (!policy.maternity_cover) why_not.push("No maternity cover — doesn't meet your stated need");
    if (policy.maternity_cover && (policy.maternity_waiting_years ?? 0) >= 6) why_not.push(`Maternity cover exists but ${policy.maternity_waiting_years}-year wait makes it nearly unusable`);
  }

  // Restoration
  if (policy.restoration_benefit && userProfile.family_size > 1) why.push("Automatic SI restoration protects your family if one member exhausts coverage");
  if (!policy.restoration_benefit && userProfile.family_size > 1) why_not.push("No restoration benefit — family floater exhausted by one illness could leave others unprotected");

  // Consumables
  if (policy.consumables_cover) why.push("Consumables covered — saves ₹10,000–₹40,000 in out-of-pocket costs per hospitalisation");

  // Network
  if (policy.network_hospitals >= 13000) why.push(`Very wide cashless network (${policy.network_hospitals.toLocaleString()} hospitals) across India`);
  if (policy.network_hospitals < 7000) why_not.push(`Smaller hospital network (${policy.network_hospitals.toLocaleString()}) — limited cashless options`);

  return { why, why_not };
}

/**
 * Determine recommendation level based on total score
 */
function getRecommendationLevel(
  score: number
): "highly_recommended" | "recommended" | "consider" | "not_recommended" {
  if (score >= 75) return "highly_recommended";
  if (score >= 60) return "recommended";
  if (score >= 45) return "consider";
  return "not_recommended";
}

// ============================================================
// MAIN ENGINE ENTRY POINT
// ============================================================

export function scoreAndRankPolicies(
  policies: Policy[],
  userProfile: UserProfile
): RecommendationResult {
  const weights = {
    budget_fit:          20,
    coverage_adequacy:   15,
    claims_reliability:  20,
    waiting_period:      15,
    feature_match:       15,
    network_score:       8,
    profile_match:       7,
  };

  const scoredPolicies: ScoredPolicy[] = policies
    .filter((policy) => {
      // Hard filters
      if (userProfile.age < policy.age_range.min) return false;
      if (userProfile.age > policy.age_range.max) return false;
      return true;
    })
    .map((policy) => {
      const effectivePremium = getEffectivePremium(
        policy,
        userProfile.age,
        userProfile.family_size
      );

      const breakdown: ScoreBreakdown = {
        budget_fit:          scoreBudgetFit(effectivePremium, userProfile.budget_annual),
        coverage_adequacy:   scoreCoverageAdequacy(policy, userProfile),
        claims_reliability:  scoreClaimsReliability(policy.claim_settlement_ratio),
        waiting_period_penalty: scoreWaitingPeriod(policy, userProfile.existing_diseases),
        feature_match:       scoreFeatureMatch(policy, userProfile),
        network_score:       scoreNetworkCoverage(policy.network_hospitals, userProfile.city_tier),
        profile_match:       scoreProfileMatch(policy, userProfile),
      };

      const totalScore =
        breakdown.budget_fit          * weights.budget_fit +
        breakdown.coverage_adequacy   * weights.coverage_adequacy +
        breakdown.claims_reliability  * weights.claims_reliability +
        breakdown.waiting_period_penalty * weights.waiting_period +
        breakdown.feature_match       * weights.feature_match +
        breakdown.network_score       * weights.network_score +
        breakdown.profile_match       * weights.profile_match;

      // Normalise to 100
      const maxPossible =
        10 * (weights.budget_fit + weights.coverage_adequacy + weights.claims_reliability +
          weights.waiting_period + weights.feature_match + weights.network_score + weights.profile_match);

      const normalisedScore = Math.round((totalScore / maxPossible) * 100);

      const { why, why_not } = buildReasons(policy, breakdown, userProfile, effectivePremium);

      return {
        policy,
        score: normalisedScore,
        score_breakdown: breakdown,
        recommendation_level: getRecommendationLevel(normalisedScore),
        why_recommended: why,
        why_not_recommended: why_not,
        effective_premium: effectivePremium,
      };
    })
    .sort((a, b) => b.score - a.score);

  const recommended = scoredPolicies.filter((p) =>
    ["highly_recommended", "recommended"].includes(p.recommendation_level)
  );

  const not_recommended = scoredPolicies.filter((p) =>
    !["highly_recommended", "recommended"].includes(p.recommendation_level)
  );

  return {
    recommended,
    not_recommended,
    user_profile: userProfile,
    total_policies_evaluated: policies.length,
  };
}

/**
 * Filter policies by UI filter state
 */
export function applyFilters(
  scored: ScoredPolicy[],
  filters: {
    max_premium?: number;
    min_claim_ratio?: number;
    requires_maternity?: boolean;
    requires_mental_health?: boolean;
    requires_restoration?: boolean;
    requires_no_copay?: boolean;
  }
): ScoredPolicy[] {
  return scored.filter((sp) => {
    if (filters.max_premium && sp.effective_premium > filters.max_premium) return false;
    if (filters.min_claim_ratio && sp.policy.claim_settlement_ratio < filters.min_claim_ratio) return false;
    if (filters.requires_maternity && !sp.policy.maternity_cover) return false;
    if (filters.requires_mental_health && !sp.policy.mental_health_cover) return false;
    if (filters.requires_restoration && !sp.policy.restoration_benefit) return false;
    if (filters.requires_no_copay && sp.policy.co_pay_percent > 0) return false;
    return true;
  });
}
