"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Shield, Star, AlertTriangle, CheckCircle, XCircle, ChevronDown, ChevronUp, Info, Sparkles, SlidersHorizontal } from "lucide-react";
import { useUserProfile } from "@/hooks/useUserProfile";
import type { RecommendationResult, ScoredPolicy } from "@/lib/types";
import { formatCurrency, formatPremiumMonthly, getClaimRatioColor } from "@/lib/utils";
import PolicyExplainerModal from "@/components/recommendations/PolicyExplainerModal";

const LEVEL_CONFIG = {
  highly_recommended: {
    label: "Top Pick",
    icon: Star,
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    badge: "bg-emerald-500 text-white",
    score_color: "text-emerald-600",
  },
  recommended: {
    label: "Recommended",
    icon: CheckCircle,
    bg: "bg-blue-50",
    border: "border-blue-200",
    badge: "bg-brand-600 text-white",
    score_color: "text-brand-600",
  },
  consider: {
    label: "Worth Considering",
    icon: Info,
    bg: "bg-amber-50",
    border: "border-amber-200",
    badge: "bg-amber-500 text-white",
    score_color: "text-amber-600",
  },
  not_recommended: {
    label: "Not Ideal",
    icon: XCircle,
    bg: "bg-slate-50",
    border: "border-slate-200",
    badge: "bg-slate-400 text-white",
    score_color: "text-slate-400",
  },
};

export default function RecommendationsPage() {
  const { profile, isLoaded } = useUserProfile();
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showNotRecommended, setShowNotRecommended] = useState(false);
  const [explainPolicy, setExplainPolicy] = useState<ScoredPolicy | null>(null);
  const [compareList, setCompareList] = useState<string[]>([]);

  useEffect(() => {
    if (!isLoaded) return;
    fetchRecommendations();
  }, [isLoaded]);

  async function fetchRecommendations() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_profile: profile }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setResult(data.data);
    } catch (e) {
      setError("Failed to load recommendations. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function toggleCompare(id: string) {
    setCompareList((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev; // Max 3
      return [...prev, id];
    });
  }

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorScreen error={error} onRetry={fetchRecommendations} />;
  if (!result) return null;

  const allScored = [...result.recommended, ...result.not_recommended];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/profile" className="flex items-center gap-2 text-slate-600 hover:text-slate-900 text-sm transition-colors">
            <ArrowLeft className="w-4 h-4" /> Edit profile
          </Link>
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-brand-600" />
            <span className="font-display text-slate-800 text-sm">AI Insurance Advisor</span>
          </div>
          {compareList.length > 0 && (
            <Link
              href={`/compare?ids=${compareList.join(",")}`}
              className="btn-primary text-xs px-4 py-2"
            >
              Compare {compareList.length} →
            </Link>
          )}
          {compareList.length === 0 && (
            <Link href="/compare" className="btn-secondary text-xs px-4 py-2">
              Compare all
            </Link>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Summary header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 border border-brand-100 text-brand-700 text-xs font-medium mb-4">
            <Sparkles className="w-3 h-3" />
            Evaluated {result.total_policies_evaluated} policies for your profile
          </div>
          <h1 className="text-3xl font-display text-slate-900 mb-2">
            {result.recommended.length > 0
              ? `${result.recommended.length} policies match your profile`
              : "Here's what we found"}
          </h1>
          <p className="text-slate-500 text-sm">
            Ranked by a deterministic scoring engine — not sponsored. 
            AI explains each recommendation below.
            {compareList.length > 0 && (
              <span className="ml-2 text-brand-600 font-medium">
                {compareList.length}/3 selected for comparison.
              </span>
            )}
          </p>
        </div>

        {/* Profile summary chip */}
        <div className="flex flex-wrap gap-2 mb-8">
          <span className="badge-slate text-xs">{profile.age} yrs · {profile.gender}</span>
          <span className="badge-slate text-xs">{profile.city}</span>
          <span className="badge-slate text-xs">Budget {formatCurrency(profile.budget_annual)}/yr</span>
          <span className="badge-slate text-xs">Family of {profile.family_size}</span>
          {!profile.existing_diseases.includes("none") && (
            <span className="badge-amber text-xs">Pre-existing condition</span>
          )}
          {profile.maternity_needed && <span className="badge-blue text-xs">Maternity needed</span>}
        </div>

        {/* Recommended policies */}
        {result.recommended.length > 0 && (
          <div className="space-y-5 mb-10">
            {result.recommended.map((sp, index) => (
              <PolicyCard
                key={sp.policy.id}
                sp={sp}
                rank={index + 1}
                isInCompare={compareList.includes(sp.policy.id)}
                onToggleCompare={() => toggleCompare(sp.policy.id)}
                onExplain={() => setExplainPolicy(sp)}
                compareDisabled={compareList.length >= 3 && !compareList.includes(sp.policy.id)}
              />
            ))}
          </div>
        )}

        {/* Not recommended section */}
        {result.not_recommended.length > 0 && (
          <div className="mt-8">
            <button
              onClick={() => setShowNotRecommended((v) => !v)}
              className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors mb-4"
            >
              {showNotRecommended ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              {showNotRecommended ? "Hide" : "Show"} {result.not_recommended.length} policies that don&apos;t match your profile
            </button>

            {showNotRecommended && (
              <div className="space-y-4">
                <p className="text-xs text-slate-400 mb-4">
                  Transparency is core to our philosophy. Here&apos;s why these policies scored lower for you.
                </p>
                {result.not_recommended.map((sp) => (
                  <PolicyCard
                    key={sp.policy.id}
                    sp={sp}
                    rank={undefined}
                    isInCompare={compareList.includes(sp.policy.id)}
                    onToggleCompare={() => toggleCompare(sp.policy.id)}
                    onExplain={() => setExplainPolicy(sp)}
                    compareDisabled={compareList.length >= 3 && !compareList.includes(sp.policy.id)}
                    dimmed
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Compare floating bar */}
      {compareList.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
          <div className="glass rounded-2xl px-6 py-4 shadow-xl flex items-center gap-4 border border-slate-200">
            <SlidersHorizontal className="w-4 h-4 text-brand-600" />
            <span className="text-sm font-medium text-slate-700">
              {compareList.length} {compareList.length === 1 ? "policy" : "policies"} selected
            </span>
            <Link
              href={`/compare?ids=${compareList.join(",")}`}
              className="btn-primary text-xs px-4 py-2"
            >
              Compare now →
            </Link>
            <button onClick={() => setCompareList([])} className="text-xs text-slate-400 hover:text-slate-600">
              Clear
            </button>
          </div>
        </div>
      )}

      {/* AI Explainer Modal */}
      {explainPolicy && (
        <PolicyExplainerModal
          scoredPolicy={explainPolicy}
          userProfile={profile}
          onClose={() => setExplainPolicy(null)}
        />
      )}
    </div>
  );
}

// ── Policy Card ──────────────────────────────────────────────

function PolicyCard({
  sp, rank, isInCompare, onToggleCompare, onExplain, compareDisabled, dimmed = false
}: {
  sp: ScoredPolicy;
  rank?: number;
  isInCompare: boolean;
  onToggleCompare: () => void;
  onExplain: () => void;
  compareDisabled: boolean;
  dimmed?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const cfg = LEVEL_CONFIG[sp.recommendation_level];
  const { policy } = sp;

  return (
    <div className={`rounded-2xl border transition-all duration-300 overflow-hidden
      ${dimmed ? "opacity-70 hover:opacity-100" : ""}
      ${isInCompare ? "ring-2 ring-brand-500 border-brand-300" : "border-slate-200 hover:border-slate-300"}
      bg-white shadow-card hover:shadow-card-hover
    `}>
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          {/* Left: insurer info */}
          <div className="flex items-start gap-4 flex-1 min-w-0">
            {/* Logo */}
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-sm"
              style={{ backgroundColor: policy.logo_color }}
            >
              {policy.logo_initial}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                {rank && (
                  <span className="text-xs font-bold text-slate-400">#{rank}</span>
                )}
                <span className={`badge text-[10px] font-bold ${cfg.badge}`}>
                  {cfg.label}
                </span>
                {policy.co_pay_percent === 0 && <span className="badge-green text-[10px]">No Co-pay</span>}
                {policy.room_rent_limit === "No limit" && <span className="badge-green text-[10px]">No Room Cap</span>}
                {policy.consumables_cover && <span className="badge-green text-[10px]">Consumables ✓</span>}
                {policy.co_pay_percent > 0 && <span className="badge-red text-[10px]">{policy.co_pay_percent}% Co-pay</span>}
              </div>
              <h3 className="font-semibold text-slate-900 text-base leading-tight">{policy.name}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{policy.insurer}</p>
            </div>
          </div>

          {/* Right: score + premium */}
          <div className="text-right flex-shrink-0">
            <div className={`text-2xl font-bold ${cfg.score_color}`}>{sp.score}</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wide">/ 100</div>
            <div className="mt-2 text-base font-semibold text-slate-800">
              {formatCurrency(sp.effective_premium)}
            </div>
            <div className="text-[10px] text-slate-400">{formatPremiumMonthly(sp.effective_premium)} · annually</div>
          </div>
        </div>

        {/* Key metrics row */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Metric
            label="Sum Insured"
            value={formatCurrency(policy.sum_insured)}
            good={policy.sum_insured >= 500000}
          />
          <Metric
            label="Claim Ratio"
            value={`${policy.claim_settlement_ratio}%`}
            good={policy.claim_settlement_ratio >= 90}
            warn={policy.claim_settlement_ratio < 87}
          />
          <Metric
            label="PED Wait"
            value={`${policy.pre_existing_disease_waiting_years} yrs`}
            good={policy.pre_existing_disease_waiting_years <= 2}
            warn={policy.pre_existing_disease_waiting_years >= 4}
          />
          <Metric
            label="Network"
            value={`${(policy.network_hospitals / 1000).toFixed(0)}k hospitals`}
            good={policy.network_hospitals >= 12000}
          />
        </div>

        {/* Why/Why not — collapsed by default */}
        {expanded && (
          <div className="mt-5 space-y-4 animate-fade-in">
            {sp.why_recommended.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-2">Why recommended</p>
                <ul className="space-y-1.5">
                  {sp.why_recommended.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {sp.why_not_recommended.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-red-600 uppercase tracking-wide mb-2">
                  {sp.recommendation_level === "not_recommended" ? "Why not ideal for you" : "Watch out for"}
                </p>
                <ul className="space-y-1.5">
                  {sp.why_not_recommended.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Hidden clauses */}
            <div>
              <p className="text-xs font-semibold text-orange-600 uppercase tracking-wide mb-2 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Hidden clauses to know
              </p>
              <ul className="space-y-1.5">
                {policy.hidden_clauses.map((c, i) => (
                  <li key={i} className="text-xs text-slate-500 leading-relaxed pl-4 border-l-2 border-orange-200">
                    {c}
                  </li>
                ))}
              </ul>
            </div>

            {/* Feature pills */}
            <div className="flex flex-wrap gap-2 pt-2">
              <FeaturePill label="Maternity" value={policy.maternity_cover} />
              <FeaturePill label="Restoration" value={policy.restoration_benefit} />
              <FeaturePill label="Consumables" value={policy.consumables_cover} />
              <FeaturePill label="Mental Health" value={policy.mental_health_cover} />
              <FeaturePill label="AYUSH" value={policy.ayush_cover} />
              <FeaturePill label="Health Checkup" value={policy.annual_health_checkup} />
            </div>
          </div>
        )}

        {/* Action row */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setExpanded((v) => !v)}
            className="btn-secondary text-xs px-4 py-2 flex-shrink-0"
          >
            {expanded ? "Less detail" : "Show detail"}
            {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
          <button
            onClick={onExplain}
            className="btn-secondary text-xs px-4 py-2 flex-shrink-0 text-brand-700 border-brand-200 hover:bg-brand-50"
          >
            <Sparkles className="w-3 h-3" />
            AI Explain
          </button>
          <button
            onClick={onToggleCompare}
            disabled={compareDisabled}
            className={`text-xs px-4 py-2 rounded-xl border font-medium transition-all flex-shrink-0
              ${isInCompare
                ? "bg-brand-600 text-white border-brand-600"
                : compareDisabled
                  ? "opacity-40 cursor-not-allowed bg-white text-slate-400 border-slate-200"
                  : "bg-white text-slate-600 border-slate-200 hover:border-brand-300"
              }`}
          >
            {isInCompare ? "✓ In compare" : "+ Compare"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, good, warn }: { label: string; value: string; good?: boolean; warn?: boolean }) {
  return (
    <div className="bg-slate-50 rounded-lg px-3 py-2.5">
      <div className="text-[10px] text-slate-400 uppercase tracking-wide mb-1">{label}</div>
      <div className={`text-sm font-semibold ${good ? "text-emerald-600" : warn ? "text-red-500" : "text-slate-700"}`}>
        {value}
      </div>
    </div>
  );
}

function FeaturePill({ label, value }: { label: string; value: boolean }) {
  return (
    <span className={`badge text-[10px] ${value ? "badge-green" : "badge-slate line-through opacity-50"}`}>
      {label}
    </span>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-4" />
        <p className="font-display text-slate-800 text-xl mb-2">Analysing policies...</p>
        <p className="text-sm text-slate-400">Running 12 scoring parameters across 15 policies</p>
      </div>
    </div>
  );
}

function ErrorScreen({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6">
      <div className="text-center max-w-sm">
        <XCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <p className="font-display text-slate-800 text-xl mb-2">Something went wrong</p>
        <p className="text-sm text-slate-500 mb-6">{error}</p>
        <button onClick={onRetry} className="btn-primary">Try again</button>
      </div>
    </div>
  );
}
