import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { UserProfile } from "./types";
import { CITY_TIERS } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(amount % 100000 === 0 ? 0 : 1)}L`;
  }
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function formatPremiumMonthly(annual: number): string {
  const monthly = Math.round(annual / 12);
  return `₹${monthly.toLocaleString("en-IN")}/mo`;
}

export function getCityTier(city: string): "tier1" | "tier2" | "tier3" {
  return CITY_TIERS[city] ?? "tier3";
}

export function getScoreColor(score: number): string {
  if (score >= 75) return "text-emerald-600";
  if (score >= 60) return "text-blue-600";
  if (score >= 45) return "text-amber-600";
  return "text-red-500";
}

export function getScoreBg(score: number): string {
  if (score >= 75) return "bg-emerald-50 border-emerald-200";
  if (score >= 60) return "bg-blue-50 border-blue-200";
  if (score >= 45) return "bg-amber-50 border-amber-200";
  return "bg-red-50 border-red-200";
}

export function getClaimRatioColor(ratio: number): string {
  if (ratio >= 91) return "text-emerald-600";
  if (ratio >= 87) return "text-amber-600";
  return "text-red-500";
}

export function profileToStorageKey(): string {
  return "aia_user_profile";
}

export function saveProfileToStorage(profile: UserProfile): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(profileToStorageKey(), JSON.stringify(profile));
}

export function loadProfileFromStorage(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(profileToStorageKey());
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function clearProfileFromStorage(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(profileToStorageKey());
}

export function ageGroup(age: number): string {
  if (age <= 25) return "Young Adult";
  if (age <= 35) return "Adult";
  if (age <= 50) return "Mid-Age";
  if (age <= 65) return "Senior";
  return "Elder";
}

export const CITIES = [
  "Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata",
  "Pune", "Ahmedabad", "Jaipur", "Lucknow", "Bhopal", "Indore",
  "Nagpur", "Visakhapatnam", "Coimbatore", "Patna", "Vadodara", "Surat",
  "Kanpur", "Mysore", "Kochi", "Chandigarh", "Bhubaneswar", "Ranchi",
  "Guwahati", "Dehradun", "Amritsar", "Jodhpur", "Raipur", "Other"
];
