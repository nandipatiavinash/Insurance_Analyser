"use client";

import { useState, useEffect } from "react";
import { X, Sparkles, CheckCircle, AlertTriangle, Loader2, ThumbsUp, Shield } from "lucide-react";
import type { ScoredPolicy, UserProfile } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

interface PolicyExplainerModalProps {
  scoredPolicy: ScoredPolicy;
  userProfile: UserProfile;
  onClose: () => void;
}

interface AIExplanation {
  headline: string;
  overview: string;
  for_your_profile: string;
  what_we_love: string[];
  watch_out_for: string[];
  bottom_line: string;
}

export default function PolicyExplainerModal({
  scoredPolicy,
  userProfile,
  onClose,
}: PolicyExplainerModalProps) {
  const [explanation, setExplanation] = useState<AIExplanation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { policy } = scoredPolicy;

  useEffect(() => {
    fetchExplanation();
  }, []);

  async function fetchExplanation() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          policy_id: policy.id,
          user_profile: userProfile,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      const parsed: AIExplanation = JSON.parse(data.explanation);
      setExplanation(parsed);
    } catch (e) {
      // Fallback to structured data if AI fails
      setExplanation({
        headline: `${policy.name} — ${policy.claim_settlement_ratio}% claim settlement ratio`,
        overview: `${policy.name} by ${policy.insurer} provides ₹${(policy.sum_insured / 100000).toFixed(0)}L coverage with access to ${policy.network_hospitals.toLocaleString()} network hospitals across India.`,
        for_your_profile: `For a ${userProfile.age}-year-old in ${userProfile.city}, this policy ${policy.pre_existing_disease_waiting_years <= 2 ? "has an acceptable waiting period" : "has a longer-than-ideal waiting period"}. ${policy.co_pay_percent > 0 ? `The ${policy.co_pay_percent}% co-pay will add out-of-pocket costs on every claim.` : "No co-pay means the insurer covers 100% of approved claims."}`,
        what_we_love: policy.pros.slice(0, 4),
        watch_out_for: policy.hidden_clauses.slice(0, 4),
        bottom_line: `Score: ${scoredPolicy.score}/100. ${scoredPolicy.recommendation_level === "highly_recommended" || scoredPolicy.recommendation_level === "recommended" ? "A solid option worth considering for your profile." : "There may be better-suited options in our recommendations."}`,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full sm:max-w-2xl max-h-[92vh] sm:max-h-[85vh] overflow-hidden rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-slate-100 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
              style={{ backgroundColor: policy.logo_color }}
            >
              {policy.logo_initial}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-500" />
                <span className="text-xs text-brand-600 font-semibold uppercase tracking-wide">AI Policy Explainer</span>
              </div>
              <h2 className="font-display text-slate-900 text-lg leading-tight">{policy.name}</h2>
              <p className="text-xs text-slate-500">{policy.insurer} · Score: {scoredPolicy.score}/100</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors ml-4 flex-shrink-0"
          >
            <X className="w-4 h-4 text-slate-600" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-6 space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="w-10 h-10 border-2 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
              <div className="text-center">
                <p className="font-medium text-slate-700 mb-1">Generating explanation...</p>
                <p className="text-xs text-slate-400">AI is analysing this policy for your specific profile</p>
              </div>
            </div>
          ) : explanation ? (
            <>
              {/* Headline */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-brand-50 to-indigo-50 border border-brand-100">
                <p className="font-display text-slate-800 text-xl leading-snug italic">
                  &ldquo;{explanation.headline}&rdquo;
                </p>
              </div>

              {/* Overview */}
              <div>
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Overview</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{explanation.overview}</p>
              </div>

              {/* For your profile */}
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                <h3 className="text-xs font-semibold text-brand-700 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <Shield className="w-3 h-3" /> For your profile specifically
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">{explanation.for_your_profile}</p>
              </div>

              {/* What we love */}
              <div>
                <h3 className="text-xs font-semibold text-emerald-700 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <CheckCircle className="w-3 h-3" /> What we like about this plan
                </h3>
                <ul className="space-y-2.5">
                  {explanation.what_we_love.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                      <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <CheckCircle className="w-3 h-3 text-emerald-600" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Watch out for */}
              <div>
                <h3 className="text-xs font-semibold text-amber-700 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <AlertTriangle className="w-3 h-3" /> Watch out for
                </h3>
                <ul className="space-y-2.5">
                  {explanation.watch_out_for.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                      <div className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <AlertTriangle className="w-3 h-3 text-amber-600" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Key metrics grid */}
              <div>
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Quick facts</h3>
                <div className="grid grid-cols-3 gap-2.5">
                  <QuickFact label="Claim Ratio" value={`${policy.claim_settlement_ratio}%`} good={policy.claim_settlement_ratio >= 90} />
                  <QuickFact label="Sum Insured" value={formatCurrency(policy.sum_insured)} good />
                  <QuickFact label="PED Wait" value={`${policy.pre_existing_disease_waiting_years}yr`} good={policy.pre_existing_disease_waiting_years <= 2} />
                  <QuickFact label="Co-pay" value={policy.co_pay_percent === 0 ? "None" : `${policy.co_pay_percent}%`} good={policy.co_pay_percent === 0} bad={policy.co_pay_percent > 0} />
                  <QuickFact label="Room Rent" value={policy.room_rent_limit === "No limit" ? "Unlimited" : "Capped"} good={policy.room_rent_limit === "No limit"} bad={policy.room_rent_limit !== "No limit"} />
                  <QuickFact label="Network" value={`${Math.round(policy.network_hospitals / 1000)}k`} good={policy.network_hospitals >= 12000} />
                </div>
              </div>

              {/* Bottom line */}
              <div className="p-5 rounded-2xl bg-slate-900 flex items-start gap-4">
                <ThumbsUp className="w-5 h-5 text-brand-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-1">Bottom line</p>
                  <p className="text-sm text-white leading-relaxed">{explanation.bottom_line}</p>
                </div>
              </div>

              {/* Disclaimer */}
              <p className="text-xs text-slate-400 text-center pb-2">
                AI explanations are based on policy data only. Not certified financial advice.
              </p>
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-slate-500 text-sm">Could not load explanation. Please try again.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function QuickFact({ label, value, good, bad }: { label: string; value: string; good?: boolean; bad?: boolean }) {
  return (
    <div className={`rounded-xl p-3 border ${good ? "bg-emerald-50 border-emerald-100" : bad ? "bg-red-50 border-red-100" : "bg-slate-50 border-slate-100"}`}>
      <div className="text-[10px] text-slate-400 uppercase tracking-wide mb-1">{label}</div>
      <div className={`text-sm font-semibold ${good ? "text-emerald-700" : bad ? "text-red-600" : "text-slate-700"}`}>{value}</div>
    </div>
  );
}
