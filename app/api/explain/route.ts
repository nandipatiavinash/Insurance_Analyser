import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import policiesData from "@/data/policies.json";
import type { Policy, UserProfile } from "@/lib/types";

const policies = policiesData as unknown as Policy[];

function buildExplainPrompt(policy: Policy, userProfile: UserProfile): string {
  const pedList = userProfile.existing_diseases
    .filter((d) => d !== "none")
    .join(", ") || "none";

  return `You are a plain-language health insurance advisor helping an Indian consumer understand a specific policy.

USER PROFILE:
- Age: ${userProfile.age} years
- City: ${userProfile.city} (${userProfile.city_tier})
- Family size: ${userProfile.family_size}
- Annual budget: ₹${userProfile.budget_annual.toLocaleString()}
- Pre-existing conditions: ${pedList}
- Maternity needed: ${userProfile.maternity_needed ? "Yes" : "No"}
- Smoker: ${userProfile.is_smoker ? "Yes" : "No"}

POLICY TO EXPLAIN (data only — do NOT fabricate numbers beyond this):
Name: ${policy.name}
Insurer: ${policy.insurer}
Annual Premium: ₹${policy.premium_annual.toLocaleString()}
Sum Insured: ₹${policy.sum_insured.toLocaleString()}
Claim Settlement Ratio: ${policy.claim_settlement_ratio}%
Network Hospitals: ${policy.network_hospitals.toLocaleString()}
Waiting Period (Pre-existing): ${policy.pre_existing_disease_waiting_years} years
Co-pay: ${policy.co_pay_percent}%
Room Rent Limit: ${policy.room_rent_limit}
Maternity Cover: ${policy.maternity_cover ? `Yes (${policy.maternity_waiting_years}-year wait)` : "No"}
Restoration Benefit: ${policy.restoration_benefit ? "Yes" : "No"}
Consumables Covered: ${policy.consumables_cover ? "Yes" : "No"}
Mental Health Covered: ${policy.mental_health_cover ? "Yes" : "No"}

PROS: ${policy.pros.join("; ")}
CONS: ${policy.cons.join("; ")}
BEST FOR: ${policy.best_for.join(", ")}
HIDDEN CLAUSES: ${policy.hidden_clauses.join("; ")}
EXCLUSIONS: ${policy.exclusions.join(", ")}

YOUR TASK:
Write a clear, honest, consumer-friendly explanation of this policy for this specific user. 

Format your response as JSON with this exact structure:
{
  "headline": "One punchy sentence (max 20 words) summarising this policy for this user",
  "overview": "2-3 sentences explaining what this policy is and who it suits best",
  "for_your_profile": "2-3 sentences explaining specifically how this policy fits or doesn't fit THIS user's profile",
  "what_we_love": ["3-4 specific genuine positives — be specific, not generic"],
  "watch_out_for": ["3-4 specific risks, hidden catches, or limitations the user should know — be frank"],
  "bottom_line": "One honest sentence — should this person consider this policy? Why or why not?"
}

Tone rules:
- Plain English only. No jargon without explanation.
- Be honest — if the policy has problems, say so.
- Be specific to THIS user's profile — not generic.
- Do NOT be salesy or recommend blindly.
- Only use the policy data above — do NOT add any numbers, benefits, or features not mentioned.`;
}

export async function POST(req: NextRequest) {
  try {
    const { policy_id, user_profile } = await req.json();

    const policy = policies.find((p) => p.id === policy_id);
    if (!policy) {
      return NextResponse.json(
        { success: false, error: "Policy not found" },
        { status: 404 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Fallback: return structured data without AI if no key configured
      return NextResponse.json({
        success: true,
        explanation: JSON.stringify({
          headline: `${policy.name} — ${policy.claim_settlement_ratio}% claim settlement, ${policy.co_pay_percent === 0 ? "no co-pay" : `${policy.co_pay_percent}% co-pay`}`,
          overview: `${policy.name} by ${policy.insurer} offers ₹${(policy.sum_insured / 100000).toFixed(0)}L coverage with a ${policy.claim_settlement_ratio}% claim settlement ratio and ${policy.network_hospitals.toLocaleString()} network hospitals.`,
          for_your_profile: `For a ${user_profile.age}-year-old in ${user_profile.city}, this policy ${policy.pre_existing_disease_waiting_years <= 2 ? "has a manageable waiting period" : "has a longer waiting period which could be a concern"}.`,
          what_we_love: policy.pros.slice(0, 4),
          watch_out_for: policy.hidden_clauses.slice(0, 4),
          bottom_line: `Review this policy carefully against your profile needs before deciding.`
        }),
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = buildExplainPrompt(policy, user_profile as UserProfile);
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Strip markdown code fences if present
    const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

    return NextResponse.json({ success: true, explanation: cleaned });
  } catch (error) {
    console.error("[explain]", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate explanation" },
      { status: 500 }
    );
  }
}
