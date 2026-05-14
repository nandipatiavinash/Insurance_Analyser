"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Shield, User, MapPin, Heart, Users, Wallet, CheckCircle } from "lucide-react";
import { useUserProfile } from "@/hooks/useUserProfile";
import type { ExistingDisease } from "@/lib/types";
import { DISEASE_LABELS } from "@/lib/types";
import { CITIES } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils";

const DISEASES: ExistingDisease[] = [
  "none", "diabetes", "hypertension", "heart_disease",
  "cancer", "kidney_disease", "asthma", "thyroid",
];

const STEPS = [
  { id: 1, label: "About You", icon: User },
  { id: 2, label: "Location & Budget", icon: Wallet },
  { id: 3, label: "Health", icon: Heart },
  { id: 4, label: "Coverage", icon: Shield },
];

export default function ProfilePage() {
  const router = useRouter();
  const { profile, setProfile, toggleDisease } = useUserProfile();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    setIsSubmitting(true);
    // Small delay for UX feel
    await new Promise((r) => setTimeout(r, 600));
    router.push("/recommendations");
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-2xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-slate-600 hover:text-slate-900 text-sm transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-600 to-indigo-500 flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-display text-slate-800 text-sm">AI Insurance Advisor</span>
          </div>
          <div className="text-xs text-slate-400 font-medium">Step {step}/4</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-slate-100">
        <div
          className="h-full bg-gradient-to-r from-brand-600 to-indigo-500 transition-all duration-500 ease-out"
          style={{ width: `${(step / 4) * 100}%` }}
        />
      </div>

      <div className="max-w-2xl mx-auto px-6 py-10">
        {/* Step indicators */}
        <div className="flex items-center justify-between mb-10 px-2">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300
                    ${step > s.id ? "bg-brand-600 text-white shadow-glow-sm" : ""}
                    ${step === s.id ? "bg-brand-600 text-white ring-4 ring-brand-100 shadow-glow-sm" : ""}
                    ${step < s.id ? "bg-slate-100 text-slate-400" : ""}
                  `}
                >
                  {step > s.id ? <CheckCircle className="w-4 h-4" /> : <s.icon className="w-4 h-4" />}
                </div>
                <span className={`text-[10px] font-medium hidden sm:block ${step >= s.id ? "text-brand-600" : "text-slate-400"}`}>
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`h-px w-12 sm:w-20 mx-1 transition-all ${step > s.id ? "bg-brand-400" : "bg-slate-200"}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: About You */}
        {step === 1 && (
          <div className="animate-fade-up">
            <h1 className="text-3xl font-display text-slate-900 mb-2">Tell us about you</h1>
            <p className="text-slate-500 mb-8 text-sm">We personalise recommendations based on your age and demographics.</p>

            <div className="space-y-5">
              {/* Age */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Your age
                  <span className="ml-2 text-brand-600 font-semibold">{profile.age} years</span>
                </label>
                <input
                  type="range"
                  min={18}
                  max={70}
                  value={profile.age}
                  onChange={(e) => setProfile({ age: Number(e.target.value) })}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>18</span><span>70</span>
                </div>
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">Gender</label>
                <div className="grid grid-cols-3 gap-3">
                  {(["male", "female", "other"] as const).map((g) => (
                    <button
                      key={g}
                      onClick={() => setProfile({ gender: g })}
                      className={`py-3 rounded-xl border text-sm font-medium capitalize transition-all
                        ${profile.gender === g
                          ? "bg-brand-600 text-white border-brand-600 shadow-glow-sm"
                          : "bg-white text-slate-600 border-slate-200 hover:border-brand-300"
                        }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Family size */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Family members to cover
                  <span className="ml-2 text-brand-600 font-semibold">{profile.family_size} {profile.family_size === 1 ? "person" : "people"}</span>
                </label>
                <div className="flex gap-3 flex-wrap">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <button
                      key={n}
                      onClick={() => setProfile({ family_size: n, maternity_needed: n >= 2 ? profile.maternity_needed : false })}
                      className={`w-12 h-12 rounded-xl border text-sm font-semibold transition-all
                        ${profile.family_size === n
                          ? "bg-brand-600 text-white border-brand-600 shadow-glow-sm"
                          : "bg-white text-slate-600 border-slate-200 hover:border-brand-300"
                        }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-400 mt-2">Include yourself + dependents</p>
              </div>

              {/* Smoker */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">Do you smoke?</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "No, non-smoker", value: false },
                    { label: "Yes, I smoke", value: true },
                  ].map((opt) => (
                    <button
                      key={String(opt.value)}
                      onClick={() => setProfile({ is_smoker: opt.value })}
                      className={`py-3 rounded-xl border text-sm font-medium transition-all
                        ${profile.is_smoker === opt.value
                          ? opt.value ? "bg-red-500 text-white border-red-500" : "bg-brand-600 text-white border-brand-600 shadow-glow-sm"
                          : "bg-white text-slate-600 border-slate-200 hover:border-brand-300"
                        }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {profile.is_smoker && (
                  <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                    ⚠ Smokers typically pay 15–40% higher premiums. We factor this in.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Location & Budget */}
        {step === 2 && (
          <div className="animate-fade-up">
            <h1 className="text-3xl font-display text-slate-900 mb-2">Location & budget</h1>
            <p className="text-slate-500 mb-8 text-sm">Medical costs vary significantly by city. Your budget helps us filter realistic options.</p>

            <div className="space-y-6">
              {/* City */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Your city</label>
                <select
                  value={profile.city}
                  onChange={(e) => setProfile({ city: e.target.value })}
                  className="input-field"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <p className="text-xs text-slate-400 mt-2">
                  Detected tier: <span className="font-medium text-slate-600 capitalize">{profile.city_tier?.replace("tier", "Tier ")}</span>
                  {profile.city_tier === "tier1" && " — higher medical costs, larger hospital networks"}
                  {profile.city_tier === "tier2" && " — moderate costs, good network coverage"}
                  {profile.city_tier === "tier3" && " — lower costs, PSU networks often stronger here"}
                </p>
              </div>

              {/* Budget */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Annual premium budget
                  <span className="ml-2 text-brand-600 font-semibold text-lg">{formatCurrency(profile.budget_annual)}</span>
                  <span className="ml-1 text-slate-400 text-xs">/ year</span>
                </label>
                <input
                  type="range"
                  min={5000}
                  max={60000}
                  step={1000}
                  value={profile.budget_annual}
                  onChange={(e) => setProfile({ budget_annual: Number(e.target.value) })}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>₹5,000</span><span>₹60,000</span>
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  That&apos;s ~{formatCurrency(Math.round(profile.budget_annual / 12))} per month
                </p>
              </div>

              {/* Preferred SI */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Preferred sum insured (coverage amount)
                  <span className="ml-2 text-brand-600 font-semibold text-lg">{formatCurrency(profile.preferred_sum_insured)}</span>
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {[300000, 500000, 750000, 1000000, 2000000].map((si) => (
                    <button
                      key={si}
                      onClick={() => setProfile({ preferred_sum_insured: si })}
                      className={`py-2.5 rounded-xl border text-xs font-semibold transition-all
                        ${profile.preferred_sum_insured === si
                          ? "bg-brand-600 text-white border-brand-600 shadow-glow-sm"
                          : "bg-white text-slate-600 border-slate-200 hover:border-brand-300"
                        }`}
                    >
                      {formatCurrency(si)}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-400 mt-3">
                  💡 Minimum ₹5L recommended for Tier-1 cities. ₹10L+ for families with existing conditions.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Health */}
        {step === 3 && (
          <div className="animate-fade-up">
            <h1 className="text-3xl font-display text-slate-900 mb-2">Your health profile</h1>
            <p className="text-slate-500 mb-8 text-sm">Pre-existing conditions significantly affect waiting periods. Be honest — it helps us give better recommendations.</p>

            <div className="space-y-6">
              {/* Existing diseases */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">Existing medical conditions</label>
                <div className="grid grid-cols-2 gap-3">
                  {DISEASES.map((d) => {
                    const selected = profile.existing_diseases.includes(d);
                    return (
                      <button
                        key={d}
                        onClick={() => toggleDisease(d)}
                        className={`py-3 px-4 rounded-xl border text-sm font-medium text-left transition-all flex items-center gap-2
                          ${selected
                            ? d === "none"
                              ? "bg-emerald-500 text-white border-emerald-500"
                              : "bg-brand-600 text-white border-brand-600"
                            : "bg-white text-slate-600 border-slate-200 hover:border-brand-300"
                          }`}
                      >
                        <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0
                          ${selected ? "border-white bg-white/30" : "border-slate-300"}`}
                        >
                          {selected && <CheckCircle className="w-3 h-3 text-white" />}
                        </div>
                        {DISEASE_LABELS[d]}
                      </button>
                    );
                  })}
                </div>
                {profile.existing_diseases.some((d) => ["heart_disease", "cancer", "kidney_disease"].includes(d)) && (
                  <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-100">
                    <p className="text-xs text-amber-700 font-medium">
                      ⚠ For serious conditions (heart, cancer, kidney), we strongly recommend ₹10L+ coverage and shorter waiting periods. We&apos;ll prioritise this in your results.
                    </p>
                  </div>
                )}
              </div>

              {/* Maternity */}
              {profile.family_size >= 2 && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">
                    Do you need maternity cover?
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setProfile({ maternity_needed: true })}
                      className={`py-3 rounded-xl border text-sm font-medium transition-all
                        ${profile.maternity_needed
                          ? "bg-brand-600 text-white border-brand-600 shadow-glow-sm"
                          : "bg-white text-slate-600 border-slate-200 hover:border-brand-300"
                        }`}
                    >
                      Yes, maternity cover needed
                    </button>
                    <button
                      onClick={() => setProfile({ maternity_needed: false })}
                      className={`py-3 rounded-xl border text-sm font-medium transition-all
                        ${!profile.maternity_needed
                          ? "bg-brand-600 text-white border-brand-600 shadow-glow-sm"
                          : "bg-white text-slate-600 border-slate-200 hover:border-brand-300"
                        }`}
                    >
                      Not needed right now
                    </button>
                  </div>
                  {profile.maternity_needed && (
                    <p className="text-xs text-slate-500 mt-2">
                      💡 Most plans have 2–6 year waiting periods for maternity. We&apos;ll penalise policies with 6-year waits.
                    </p>
                  )}
                </div>
              )}

              {/* Mental health */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">
                  Mental health hospitalisation cover needed?
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setProfile({ mental_health_needed: true })}
                    className={`py-3 rounded-xl border text-sm font-medium transition-all
                      ${profile.mental_health_needed
                        ? "bg-brand-600 text-white border-brand-600 shadow-glow-sm"
                        : "bg-white text-slate-600 border-slate-200 hover:border-brand-300"
                      }`}
                  >
                    Yes, important to me
                  </button>
                  <button
                    onClick={() => setProfile({ mental_health_needed: false })}
                    className={`py-3 rounded-xl border text-sm font-medium transition-all
                      ${!profile.mental_health_needed
                        ? "bg-brand-600 text-white border-brand-600 shadow-glow-sm"
                        : "bg-white text-slate-600 border-slate-200 hover:border-brand-300"
                      }`}
                  >
                    Not a priority
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Confirm */}
        {step === 4 && (
          <div className="animate-fade-up">
            <h1 className="text-3xl font-display text-slate-900 mb-2">Confirm your profile</h1>
            <p className="text-slate-500 mb-8 text-sm">Review your details before we generate personalised recommendations.</p>

            <div className="space-y-4">
              {/* Summary card */}
              <div className="card p-6 space-y-4">
                <SummaryRow icon={User} label="Profile" value={`${profile.age} years · ${profile.gender} · ${profile.family_size === 1 ? "Individual" : `Family of ${profile.family_size}`}`} />
                <SummaryRow icon={MapPin} label="Location" value={`${profile.city} (${profile.city_tier?.replace("tier", "Tier ")})`} />
                <SummaryRow icon={Wallet} label="Budget" value={`${formatCurrency(profile.budget_annual)}/year · Preferred SI: ${formatCurrency(profile.preferred_sum_insured)}`} />
                <SummaryRow
                  icon={Heart}
                  label="Health"
                  value={profile.existing_diseases.includes("none")
                    ? "No pre-existing conditions"
                    : profile.existing_diseases.map((d) => DISEASE_LABELS[d as ExistingDisease]).join(", ")
                  }
                />
                <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2 text-xs">
                  {profile.is_smoker && <span className="badge-red">Smoker</span>}
                  {profile.maternity_needed && <span className="badge-blue">Maternity needed</span>}
                  {profile.mental_health_needed && <span className="badge-blue">Mental health cover</span>}
                  {!profile.is_smoker && <span className="badge-green">Non-smoker</span>}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-brand-50 border border-brand-100 text-xs text-brand-700">
                <strong>How we use this:</strong> Our scoring engine evaluates all 15 policies against your profile using 
                deterministic rules — no AI guesswork. AI then explains the results in plain language.
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3 mt-10">
          {step > 1 && (
            <button onClick={() => setStep(s => s - 1)} className="btn-secondary flex-1">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          )}
          {step < 4 ? (
            <button onClick={() => setStep(s => s + 1)} className="btn-primary flex-1">
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="btn-primary flex-1 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Analysing...
                </>
              ) : (
                <>
                  Get my recommendations <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function SummaryRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon className="w-4 h-4 text-slate-500" />
      </div>
      <div>
        <div className="text-xs text-slate-400 font-medium uppercase tracking-wide">{label}</div>
        <div className="text-sm text-slate-700 font-medium mt-0.5">{value}</div>
      </div>
    </div>
  );
}
