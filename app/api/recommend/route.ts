import { NextRequest, NextResponse } from "next/server";
import policies from "@/data/policies.json";
import { scoreAndRankPolicies } from "@/lib/scoring";
import type { UserProfile } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const userProfile = body.user_profile as UserProfile;

    if (!userProfile || !userProfile.age || !userProfile.city) {
      return NextResponse.json(
        { success: false, error: "Invalid user profile" },
        { status: 400 }
      );
    }

    const result = scoreAndRankPolicies(policies as any, userProfile);

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("[recommend]", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate recommendations" },
      { status: 500 }
    );
  }
}
