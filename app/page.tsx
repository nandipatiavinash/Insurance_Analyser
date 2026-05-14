"use client";

import Link from "next/link";
import { ArrowRight, Shield, Eye, Brain, TrendingUp, CheckCircle, AlertTriangle, Star, ChevronRight } from "lucide-react";

const FEATURES = [
  {
    icon: Brain,
    title: "AI-Powered Analysis",
    description:
      "Our scoring engine evaluates 12+ parameters per policy and AI explains the reasoning in plain language — no jargon.",
    color: "brand",
  },
  {
    icon: Eye,
    title: "Hidden Clause Detection",
    description:
      "We surface room rent traps, co-pay catches, disease sub-limits and waiting period surprises you'd never notice yourself.",
    color: "amber",
  },
  {
    icon: Shield,
    title: "Honest Recommendations",
    description:
      "Deterministic scoring, not sponsored rankings. We tell you why a policy is NOT ideal for you — not just what to buy.",
    color: "emerald",
  },
  {
    icon: TrendingUp,
    title: "Real Policy Data",
    description:
      "15+ Indian health insurance policies with actual claim settlement ratios, hospital networks, and verified terms.",
    color: "indigo",
  },
];

const STATS = [
  { value: "15+", label: "Policies Compared" },
  { value: "12", label: "Scoring Parameters" },
  { value: "100%", label: "Deterministic Logic" },
  { value: "0", label: "Sponsored Results" },
];

const HIDDEN_EXAMPLES = [
  {
    clause: "Room Rent Cap Trap",
    description:
      "A ₹5,000/day room cap means if you take a ₹8,000 room, ALL your charges (doctor, surgery, medicines) get cut proportionately by 37.5%.",
    severity: "high",
  },
  {
    clause: "Co-Pay Shock",
    description:
      "A 20% co-pay sounds small — but on a ₹5 lakh claim, you pay ₹1 lakh out of pocket. Every. Single. Time.",
    severity: "high",
  },
  {
    clause: "Maternity Mirage",
    description:
      "Some plans offer maternity cover with a 6-year waiting period. By the time you can use it, your planning window has passed.",
    severity: "medium",
  },
  {
    clause: "NCB Trap",
    description:
      "A single ₹500 OPD claim can wipe out years of No Claim Bonus accumulation on some policies.",
    severity: "medium",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Build your profile",
    description: "Tell us your age, city, family size, budget, and any existing conditions. 2 minutes.",
  },
  {
    step: "02",
    title: "Engine scores policies",
    description: "Our deterministic engine evaluates 15 policies across 12 parameters specific to your situation.",
  },
  {
    step: "03",
    title: "AI explains why",
    description: "Get plain-language explanations for each recommendation — including why some policies were ruled out.",
  },
  {
    step: "04",
    title: "Compare side by side",
    description: "Deep-dive any two or three policies with a visual comparison that highlights the differences that matter.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* ── Navigation ── */}
      <nav className="sticky top-0 z-50 glass border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-600 to-indigo-500 flex items-center justify-center shadow-glow-sm">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-display text-lg text-slate-900">
              AI Insurance <span className="text-brand-600">Advisor</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-600 font-medium">
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">How it works</a>
            <a href="#hidden-clauses" className="hover:text-slate-900 transition-colors">Hidden Clauses</a>
            <a href="#features" className="hover:text-slate-900 transition-colors">Features</a>
          </div>
          <Link href="/profile" className="btn-primary text-sm px-5 py-2.5">
            Get Started <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden pt-24 pb-32 px-6">
        {/* Background glow */}
        <div className="absolute inset-0 bg-hero-glow pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] 
                        bg-gradient-radial from-brand-100/50 via-transparent to-transparent 
                        pointer-events-none" />

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full 
                          bg-brand-50 border border-brand-100 text-brand-700 text-xs font-medium mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
            India&apos;s first honest insurance comparison platform
          </div>

          <h1 className="text-5xl md:text-7xl font-display font-normal text-slate-900 leading-[1.08] tracking-tight mb-8">
            Compare insurance{" "}
            <em className="text-brand-600 not-italic">intelligently.</em>
            <br />
            Not just premiums.
          </h1>

          <p className="text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed mb-12 font-sans font-light">
            We analyse 15+ Indian health insurance policies using a{" "}
            <span className="text-slate-700 font-medium">deterministic scoring engine</span>, surface hidden
            clauses you&apos;d never notice, and explain everything in plain language.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/profile" className="btn-primary text-base px-8 py-4 shadow-glow-sm">
              Find my ideal plan <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/compare" className="btn-secondary text-base px-8 py-4">
              Browse all policies
            </Link>
          </div>

          <p className="mt-6 text-sm text-slate-400">
            Free · No sign-up required · No spam · No sponsored results
          </p>
        </div>

        {/* Stats strip */}
        <div className="relative max-w-3xl mx-auto mt-20 grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-3xl font-display text-brand-600 mb-1">{s.value}</div>
              <div className="text-sm text-slate-500">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Social proof / trust bar ── */}
      <section className="bg-slate-50 border-y border-slate-100 py-5 px-6">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            Based on IRDAI public data
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            No insurer partnerships
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            No sponsored rankings
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            Transparent scoring logic
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            AI explains every decision
          </div>
        </div>
      </section>

      {/* ── Hidden Clauses ── */}
      <section id="hidden-clauses" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="section-label">The problem</p>
            <h2 className="text-4xl md:text-5xl font-display text-slate-900 mb-5">
              What your insurer{" "}
              <em className="text-amber-500 not-italic">doesn&apos;t</em> tell you
            </h2>
            <p className="text-lg text-slate-500 max-w-xl mx-auto">
              Traditional comparison sites show you premiums. We show you the hidden catches
              that make the difference between a good claim and a shocking rejection.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {HIDDEN_EXAMPLES.map((ex) => (
              <div
                key={ex.clause}
                className="group p-6 rounded-2xl border bg-white hover:border-amber-200 hover:bg-amber-50/30 
                           transition-all duration-300 cursor-default"
              >
                <div className="flex items-start gap-4">
                  <div className="mt-0.5 w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-slate-800 text-sm">{ex.clause}</span>
                      <span className={`badge ${ex.severity === "high" ? "badge-red" : "badge-amber"}`}>
                        {ex.severity === "high" ? "High Risk" : "Watch Out"}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{ex.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/profile"
              className="inline-flex items-center gap-2 text-brand-600 font-medium text-sm hover:gap-3 transition-all"
            >
              See which of these affect your recommended policies
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" className="py-24 px-6 bg-slate-900">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="section-label text-brand-400">Process</p>
            <h2 className="text-4xl md:text-5xl font-display text-white mb-5">
              How it works
            </h2>
            <p className="text-lg text-slate-400 max-w-xl mx-auto">
              No chatbot. No random AI outputs. Structured logic, explainable by design.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-0 md:gap-0 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-8 left-[calc(12.5%+1rem)] right-[calc(12.5%+1rem)] h-px bg-gradient-to-r from-brand-800 via-brand-600 to-brand-800" />

            {HOW_IT_WORKS.map((step, i) => (
              <div key={step.step} className="relative text-center px-4 pb-8 md:pb-0">
                <div className="w-16 h-16 rounded-2xl bg-navy-800 border border-slate-700 
                                flex items-center justify-center mx-auto mb-5 relative z-10">
                  <span className="font-mono text-brand-400 text-lg font-bold">{step.step}</span>
                </div>
                <h3 className="font-semibold text-white mb-2 text-sm">{step.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 text-center">
            <Link href="/profile" className="btn-primary text-sm px-7 py-3.5">
              Start my analysis <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="section-label">What sets us apart</p>
            <h2 className="text-4xl md:text-5xl font-display text-slate-900 mb-5">
              Built for trust, not conversions
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="card p-8 group">
                <div className={`w-12 h-12 rounded-xl mb-5 flex items-center justify-center
                  ${f.color === "brand" ? "bg-brand-50" : ""}
                  ${f.color === "amber" ? "bg-amber-50" : ""}
                  ${f.color === "emerald" ? "bg-emerald-50" : ""}
                  ${f.color === "indigo" ? "bg-indigo-50" : ""}
                `}>
                  <f.icon className={`w-6 h-6 
                    ${f.color === "brand" ? "text-brand-600" : ""}
                    ${f.color === "amber" ? "text-amber-600" : ""}
                    ${f.color === "emerald" ? "text-emerald-600" : ""}
                    ${f.color === "indigo" ? "text-indigo-600" : ""}
                  `} />
                </div>
                <h3 className="font-semibold text-slate-800 text-lg mb-3">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-6 bg-gradient-to-br from-brand-600 to-indigo-600">
        <div className="max-w-2xl mx-auto text-center">
          <Star className="w-10 h-10 text-white/60 mx-auto mb-6" />
          <h2 className="text-4xl md:text-5xl font-display text-white mb-5">
            Ready for honest insurance advice?
          </h2>
          <p className="text-blue-100 mb-10 text-lg leading-relaxed">
            Takes 2 minutes. No signup. No spam. Just clear, intelligent recommendations 
            based on your actual situation.
          </p>
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 bg-white text-brand-700 font-semibold 
                       text-base px-8 py-4 rounded-xl hover:bg-blue-50 transition-colors shadow-lg
                       active:scale-[0.98]"
          >
            Build my profile <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-slate-900 py-12 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start gap-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-600 to-indigo-500 flex items-center justify-center">
                  <Shield className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="font-display text-white">AI Insurance Advisor</span>
              </div>
              <p className="text-slate-500 text-sm max-w-xs leading-relaxed">
                Educational comparison platform. All data is indicative and for demonstration only.
                Not certified financial advice.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-16 gap-y-3 text-sm text-slate-500">
              <Link href="/profile" className="hover:text-slate-300 transition-colors">Get Recommendations</Link>
              <Link href="/compare" className="hover:text-slate-300 transition-colors">Compare Policies</Link>
              <a href="#how-it-works" className="hover:text-slate-300 transition-colors">How It Works</a>
              <a href="#features" className="hover:text-slate-300 transition-colors">Features</a>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-800 text-center text-xs text-slate-600">
            © {new Date().getFullYear()} AI Insurance Advisor — Mock MVP for demonstration purposes.{" "}
            Data is illustrative and not sourced from IRDAI filings.
          </div>
        </div>
      </footer>
    </div>
  );
}
