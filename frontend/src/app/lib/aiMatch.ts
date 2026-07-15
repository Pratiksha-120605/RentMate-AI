import type { AIMatch, Listing, TenantProfile } from "@/app/types";

/**
 * Deterministic AI-style compatibility score.
 * Weights: budget 50, location 30, roomType 10, furnishing 10.
 */
export function computeMatch(
  profile: TenantProfile | null,
  listing: Listing,
): AIMatch {
  if (!profile) {
    return {
      score: 0,
      reasons: ["Complete your tenant profile to see AI compatibility."],
      summary: "Profile incomplete",
    };
  }

  const reasons: string[] = [];
  let score = 0;

  // Budget: 50 pts
  if (listing.rent >= profile.minBudget && listing.rent <= profile.maxBudget) {
    score += 50;
    reasons.push(
      `Rent ₹${listing.rent.toLocaleString()} fits your budget of ₹${profile.minBudget.toLocaleString()}–₹${profile.maxBudget.toLocaleString()}.`,
    );
  } else {
    const band = profile.maxBudget * 0.15;
    const diff = Math.min(
      Math.abs(listing.rent - profile.minBudget),
      Math.abs(listing.rent - profile.maxBudget),
    );
    if (diff <= band) {
      score += 25;
      reasons.push(
        `Rent is close to your budget (within ~15%), slight stretch of ₹${diff.toLocaleString()}.`,
      );
    } else {
      reasons.push(
        `Rent ₹${listing.rent.toLocaleString()} is outside your budget range.`,
      );
    }
  }

  // Location: 30 pts
  if (
    profile.preferredLocation.trim().toLowerCase() ===
    listing.location.trim().toLowerCase()
  ) {
    score += 30;
    reasons.push(`Located in ${listing.location}, your preferred city.`);
  } else {
    reasons.push(
      `Located in ${listing.location}, different from your preferred ${profile.preferredLocation}.`,
    );
  }

  // Room type: 10 pts
  if (profile.roomPreference === listing.roomType) {
    score += 10;
    reasons.push(`Room type "${listing.roomType}" matches your preference.`);
  }

  // Furnishing bonus: 10 pts (furnished always a plus)
  if (listing.furnishing === "furnished") {
    score += 10;
    reasons.push("Fully furnished — move in without setup.");
  } else if (listing.furnishing === "semi-furnished") {
    score += 5;
  }

  score = Math.max(0, Math.min(100, score));

  const summary =
    score >= 85
      ? "Excellent match"
      : score >= 65
        ? "Good match"
        : score >= 40
          ? "Fair match"
          : "Low match";

  return { score, reasons, summary };
}
