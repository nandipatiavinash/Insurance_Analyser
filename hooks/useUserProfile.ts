"use client";

import { useState, useEffect, useCallback } from "react";
import type { UserProfile, ExistingDisease } from "@/lib/types";
import { saveProfileToStorage, loadProfileFromStorage, getCityTier } from "@/lib/utils";

const DEFAULT_PROFILE: UserProfile = {
  age: 32,
  gender: "male",
  city: "Bangalore",
  city_tier: "tier1",
  budget_annual: 20000,
  is_smoker: false,
  family_size: 1,
  existing_diseases: ["none"],
  preferred_sum_insured: 500000,
  maternity_needed: false,
  mental_health_needed: false,
};

export function useUserProfile() {
  const [profile, setProfileState] = useState<UserProfile>(DEFAULT_PROFILE);
  const [isLoaded, setIsLoaded] = useState(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    const stored = loadProfileFromStorage();
    if (stored) setProfileState(stored);
    setIsLoaded(true);
  }, []);

  const setProfile = useCallback((updates: Partial<UserProfile>) => {
    setProfileState((prev) => {
      const next = { ...prev, ...updates };
      // Recompute city tier whenever city changes
      if (updates.city) {
        next.city_tier = getCityTier(updates.city);
      }
      saveProfileToStorage(next);
      return next;
    });
  }, []);

  const toggleDisease = useCallback((disease: ExistingDisease) => {
    setProfileState((prev) => {
      let diseases = [...prev.existing_diseases];

      if (disease === "none") {
        diseases = ["none"];
      } else {
        diseases = diseases.filter((d) => d !== "none");
        if (diseases.includes(disease)) {
          diseases = diseases.filter((d) => d !== disease);
          if (diseases.length === 0) diseases = ["none"];
        } else {
          diseases.push(disease);
        }
      }

      const next = { ...prev, existing_diseases: diseases };
      saveProfileToStorage(next);
      return next;
    });
  }, []);

  const resetProfile = useCallback(() => {
    setProfileState(DEFAULT_PROFILE);
    saveProfileToStorage(DEFAULT_PROFILE);
  }, []);

  return {
    profile,
    setProfile,
    toggleDisease,
    resetProfile,
    isLoaded,
  };
}
