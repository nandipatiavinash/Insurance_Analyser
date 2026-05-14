"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Shield, Plus, X, Check, Minus, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import policiesData from "@/data/policies.json";
import type { Policy } from "@/lib/types";
import { formatCurrency, formatPremiumMonthly } from "@/lib/utils";

const policies = policiesData as unknown as Policy[];

const COMPARE_ROWS: {
  key: string;
  label: string;
  section: string;
  format: (p: Policy) => { value: string; good?: boolean; bad?: boolean; neutral?: boolean };
}[] = [
  // Financials
  { key: "premium", section: "Cost", label: "Annual Premium", format: (p) => ({ value: formatCurrency(p.premium_annual), neutral: true }) },
  { key: "sum_insured", section: "Cost", label: "Sum Insured", format: (p) => ({ value: formatCurrency(p.sum_insured), good: p.sum_insured >= 500000 }) },
  { key: "effective_premium", section: "Cost", label: "Monthly Cost", format: (p) => ({ value: `~${formatPremiumMonthly(p.premium_annual)}`, neutral: true }) },
  // Claims
  { key: "csr", section: "Reliability", label: "Claim Settlement Ratio", format: (p) => ({ value: `${p.claim_settlement_ratio}%`, good: p.claim_settlement_ratio >= 90, bad: p.claim_settlement_ratio < 86 }) },
  { key: "network", section: "Reliability", label: "Hospital Network", format: (p) => ({ value: `${p.network_hospitals.toLocaleString()} hospitals`, good: p.network_hospitals >= 12000, bad: p.network_hospitals < 7000 }) },
  // Coverage terms
  { key: "copay", section: "Coverage Terms", label: "Co-Pay", format: (p) => ({ value: p.co_pay_percent === 0 ? "None ✓" : `${p.co_pay_percent}% on every claim`, good: p.co_pay_percent === 0, bad: p.co_pay_percent > 0 }) },
  { key: "room_rent", section: "Coverage Terms", label: "Room Rent Limit", format: (p) => ({ value: p.room_rent_limit, good: p.room_rent_limit === "No limit", bad: p.room_rent_limit !== "No limit" }) },
  { key: "ped_wait", section: "Coverage Terms", label: "Pre-Existing Disease Wait", format: (p) => ({ value: `${p.pre_existing_disease_waiting_years} years`, good: p.pre_existing_disease_waiting_years <= 2, bad: p.pre_existing_disease_waiting_years >= 4 }) },
  { key: "ncb", section: "Coverage Terms", label: "No Claim Bonus", format: (p) => ({ value: `+${p.no_claim_bonus_percent}%/year`, good: p.no_claim_bonus_percent >= 50 }) },
  // Features
  { key: "maternity", section: "Features", label: "Maternity Cover", format: (p) => ({ value: p.maternity_cover ? `Yes (${p.maternity_waiting_years}yr wait)` : "Not covered", good: p.maternity_cover && (p.maternity_waiting_years ?? 99) <= 2, bad: !p.maternity_cover }) },
  { key: "restoration", section: "Features", label: "Restoration Benefit", format: (p) => ({ value: p.restoration_benefit ? "Yes" : "No", good: p.restoration_benefit, bad: !p.restoration_benefit }) },
  { key: "consumables", section: "Features", label: "Consumables Cover", format: (p) => ({ value: p.consumables_cover ? "Covered ✓" : "Not covered", good: p.consumables_cover, bad: !p.consumables_cover }) },
  { key: "mental", section: "Features", label: "Mental Health Cover", format: (p) => ({ value: p.mental_health_cover ? "Covered ✓" : "Not covered", good: p.mental_health_cover }) },
  { key: "ayush", section: "Features", label: "AYUSH Cover", format: (p) => ({ value: p.ayush_cover ? "Covered ✓" : "No", good: p.ayush_cover }) },
  { key: "daycare", section: "Features", label: "Day-Care Procedures", format: (p) => ({ value: `${p.day_care_procedures}+`, good: p.day_care_procedures >= 500 }) },
  { key: "checkup", section: "Features", label: "Annual Health Checkup", format: (p) => ({ value: p.annual_health_checkup ? "Included" : "Not included", good: p.annual_health_checkup }) },
];

const SECTIONS = COMPARE_ROWS.map((r) => r.section).filter((s, i, arr) => arr.indexOf(s) === i);

function ComparePageInner() {
  const searchParams = useSearchParams();
  const idsParam = searchParams.get("ids");

  const initialIds = idsParam
    ? idsParam.split(",").filter((id) => policies.find((p) => p.id === id)).slice(0, 3)
    : policies.slice(0, 2).map((p) => p.id);

  const [selectedIds, setSelectedIds] = useState<string[]>(initialIds);
  const [collapsedSections, setCollapsedSections] = useState<string[]>([]);
  const [showHidden, setShowHidden] = useState<string | null>(null);

  const selectedPolicies = selectedIds
    .map((id) => policies.find((p) => p.id === id))
    .filter(Boolean) as Policy[];

  function addPolicy(id: string) {
    if (selectedIds.includes(id) || selectedIds.length >= 3) return;
    setSelectedIds((prev) => [...prev, id]);
  }

  function removePolicy(id: string) {
    setSelectedIds((prev) => prev.filter((x) => x !== id));
  }

  function toggleSection(section: string) {
    setCollapsedSections((prev) =>
      prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section]
    );
  }

  const availableToAdd = policies.filter((p) => !selectedIds.includes(p.id));

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/recommendations" className="flex items-center gap-2 text-slate-600 hover:text-slate-900 text-sm transition-colors flex-shrink-0">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-brand-600" />
            <span className="font-display text-slate-800 text-sm hidden sm:block">Policy Comparison</span>
          </div>
          <Link href="/profile" className="btn-primary text-xs px-4 py-2 flex-shrink-0">
            My recommendations
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-display text-slate-900 mb-1">Compare policies</h1>
          <p className="text-sm text-slate-500">Side-by-side comparison of up to 3 policies. Green = better, red = watch out.</p>
        </div>

        {/* Policy selectors */}
        <div className="grid gap-4 mb-8"
          style={{ gridTemplateColumns: `200px repeat(${Math.max(selectedPolicies.length, 1)}, 1fr)` }}
        >
          {/* Empty corner */}
          <div />

          {/* Selected policy headers */}
          {selectedPolicies.map((policy) => (
            <div key={policy.id} className="relative card p-4 text-center">
              <button
                onClick={() => removePolicy(policy.id)}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-slate-100 hover:bg-red-50 hover:text-red-500 flex items-center justify-center transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-sm mx-auto mb-3 shadow-sm"
                style={{ backgroundColor: policy.logo_color }}
              >
                {policy.logo_initial}
              </div>
              <h3 className="font-semibold text-slate-800 text-sm leading-tight">{policy.name}</h3>
              <p className="text-xs text-slate-400 mt-1">{policy.insurer}</p>
              <div className="mt-3 text-lg font-bold text-slate-900">{formatCurrency(policy.premium_annual)}</div>
              <div className="text-xs text-slate-400">/year</div>
            </div>
          ))}

          {/* Add policy button */}
          {selectedPolicies.length < 3 && (
            <div className="card p-4 flex flex-col items-center justify-center border-dashed border-2 border-slate-200 bg-transparent hover:border-brand-300 hover:bg-brand-50/30 transition-all group cursor-pointer">
              <AddPolicyDropdown
                policies={availableToAdd}
                onAdd={addPolicy}
              />
            </div>
          )}
        </div>

        {/* Comparison table */}
        {selectedPolicies.length > 0 && (
          <div className="space-y-4">
            {SECTIONS.map((section) => {
              const sectionRows = COMPARE_ROWS.filter((r) => r.section === section);
              const isCollapsed = collapsedSections.includes(section);

              return (
                <div key={section} className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-card">
                  {/* Section header */}
                  <button
                    onClick={() => toggleSection(section)}
                    className="w-full flex items-center justify-between px-5 py-4 bg-slate-50 border-b border-slate-100 hover:bg-slate-100 transition-colors"
                  >
                    <span className="font-semibold text-slate-700 text-sm uppercase tracking-wide">{section}</span>
                    {isCollapsed ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronUp className="w-4 h-4 text-slate-400" />}
                  </button>

                  {!isCollapsed && (
                    <div>
                      {sectionRows.map((row, rowIndex) => (
                        <div
                          key={row.key}
                          className={`grid gap-4 items-center px-5 py-3.5 ${rowIndex % 2 === 0 ? "bg-white" : "bg-slate-50/50"}`}
                          style={{ gridTemplateColumns: `200px repeat(${selectedPolicies.length}, 1fr)` }}
                        >
                          {/* Row label */}
                          <div className="text-xs font-medium text-slate-500">{row.label}</div>

                          {/* Policy values */}
                          {selectedPolicies.map((policy) => {
                            const { value, good, bad, neutral } = row.format(policy);
                            return (
                              <div key={policy.id} className="text-center">
                                <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-medium
                                  ${good ? "bg-emerald-50 text-emerald-700" : ""}
                                  ${bad ? "bg-red-50 text-red-600" : ""}
                                  ${neutral || (!good && !bad) ? "text-slate-600" : ""}
                                `}>
                                  {value}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Hidden Clauses section */}
            <div className="bg-white rounded-2xl border border-amber-200 overflow-hidden shadow-card">
              <div className="flex items-center gap-2 px-5 py-4 bg-amber-50 border-b border-amber-100">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span className="font-semibold text-amber-800 text-sm uppercase tracking-wide">
                  Hidden Clauses & Traps
                </span>
                <span className="ml-auto text-xs text-amber-600">Read before buying</span>
              </div>

              <div className="grid gap-4 p-5"
                style={{ gridTemplateColumns: `repeat(${selectedPolicies.length}, 1fr)` }}
              >
                {selectedPolicies.map((policy) => (
                  <div key={policy.id}>
                    <div className="text-xs font-semibold text-slate-700 mb-3">{policy.name}</div>
                    <ul className="space-y-2">
                      {policy.hidden_clauses.map((clause, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-600 leading-relaxed">
                          <AlertTriangle className="w-3 h-3 text-amber-500 flex-shrink-0 mt-0.5" />
                          {clause}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Exclusions section */}
            <div className="bg-white rounded-2xl border border-red-100 overflow-hidden shadow-card">
              <div className="flex items-center gap-2 px-5 py-4 bg-red-50 border-b border-red-100">
                <X className="w-4 h-4 text-red-500" />
                <span className="font-semibold text-red-700 text-sm uppercase tracking-wide">Exclusions</span>
              </div>

              <div className="grid gap-4 p-5"
                style={{ gridTemplateColumns: `repeat(${selectedPolicies.length}, 1fr)` }}
              >
                {selectedPolicies.map((policy) => (
                  <div key={policy.id}>
                    <div className="text-xs font-semibold text-slate-700 mb-3">{policy.name}</div>
                    <ul className="space-y-1.5">
                      {policy.exclusions.map((exc, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-500">
                          <X className="w-2.5 h-2.5 text-red-400 flex-shrink-0 mt-0.5" />
                          {exc}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Best for section */}
            <div className="bg-white rounded-2xl border border-emerald-100 overflow-hidden shadow-card mb-8">
              <div className="flex items-center gap-2 px-5 py-4 bg-emerald-50 border-b border-emerald-100">
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="font-semibold text-emerald-700 text-sm uppercase tracking-wide">Best For</span>
              </div>

              <div className="grid gap-4 p-5"
                style={{ gridTemplateColumns: `repeat(${selectedPolicies.length}, 1fr)` }}
              >
                {selectedPolicies.map((policy) => (
                  <div key={policy.id}>
                    <div className="text-xs font-semibold text-slate-700 mb-3">{policy.name}</div>
                    <ul className="space-y-1.5">
                      {policy.best_for.map((b, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                          <Check className="w-2.5 h-2.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* All policies list */}
        <div className="mt-10">
          <h2 className="text-lg font-display text-slate-800 mb-4">All 15 policies</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {policies.map((policy) => {
              const isSelected = selectedIds.includes(policy.id);
              return (
                <div
                  key={policy.id}
                  className={`card p-4 flex items-center gap-4 cursor-pointer transition-all
                    ${isSelected ? "ring-2 ring-brand-500 border-brand-200" : "hover:border-slate-300"}
                  `}
                  onClick={() => isSelected ? removePolicy(policy.id) : addPolicy(policy.id)}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                    style={{ backgroundColor: policy.logo_color }}
                  >
                    {policy.logo_initial}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-slate-800 text-sm truncate">{policy.name}</div>
                    <div className="text-xs text-slate-400">{formatCurrency(policy.premium_annual)}/yr · {formatCurrency(policy.sum_insured)} SI</div>
                  </div>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all
                    ${isSelected ? "bg-brand-600 border-brand-600" : "border-slate-200"}
                  `}>
                    {isSelected && <Check className="w-3 h-3 text-white" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function AddPolicyDropdown({ policies, onAdd }: { policies: Policy[]; onAdd: (id: string) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative w-full text-center">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex flex-col items-center gap-2 text-slate-400 hover:text-brand-600 transition-colors w-full py-4"
      >
        <div className="w-10 h-10 rounded-full border-2 border-dashed border-slate-300 hover:border-brand-400 flex items-center justify-center transition-colors">
          <Plus className="w-5 h-5" />
        </div>
        <span className="text-xs font-medium">Add policy</span>
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 z-20 mt-2 bg-white rounded-2xl border border-slate-100 shadow-xl max-h-60 overflow-y-auto">
          {policies.map((p) => (
            <button
              key={p.id}
              onClick={() => { onAdd(p.id); setOpen(false); }}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 transition-colors text-left"
            >
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
                style={{ backgroundColor: p.logo_color }}
              >
                {p.logo_initial}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-700 truncate">{p.name}</div>
                <div className="text-[10px] text-slate-400">{formatCurrency(p.premium_annual)}/yr</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
      </div>
    }>
      <ComparePageInner />
    </Suspense>
  );
}
