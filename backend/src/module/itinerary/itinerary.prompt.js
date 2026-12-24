import { ITEM_CATEGORIES } from "./itinerary.validation.js";

export const ITINERARY_SYSTEM_INSTRUCTION = `You are an expert Nepal group travel planner.
Generate realistic, safe, well-paced day-by-day trip itineraries strictly as valid JSON.
Always respect the group's budget limit (in NPR per person), difficulty limit, altitude safety/acclimatization, travel times, and shared interests.
Do not wrap JSON in markdown fences or include any commentary outside the JSON object.`;

const PACE_GUIDANCE = {
  RELAXED: "Keep daily schedules light (3-4 items/day) with generous rest and leisure time.",
  BALANCED: "Balance activities, local food, travel, and rest (4-6 items/day).",
  PACKED: "Maximize sightseeing and activities (6-8 items/day) while staying realistic.",
};

function formatRoutePlanSection(routePlan) {
  if (!routePlan) {
    return "No precomputed route plan is attached. Include realistic travel timing for arrival on Day 1 and departure on the final day.";
  }

  const legs = Array.isArray(routePlan.legs) ? routePlan.legs : [];
  const legSummary = legs.length
    ? legs
        .map((leg, i) => {
          const from = leg.fromName || leg.fromPlaceId || "start";
          const to = leg.toName || leg.toPlaceId || "end";
          return `  ${i + 1}. ${from} -> ${to}: ${leg.distanceKm ?? "?"} km, ${leg.durationMin ?? "?"} min`;
        })
        .join("\n")
    : "  (No detailed legs recorded)";

  return `Precomputed route plan (${routePlan.mode}, optimized for ${routePlan.metric}):
- Total distance: ${routePlan.totalDistanceKm} km
- Total duration: ${routePlan.totalDurationMin} min
- Legs:
${legSummary}
Use this exact travel duration for the outbound/return TRAVEL items where appropriate.`;
}

export function buildItineraryPrompt({
  destination,
  groupName,
  constraints,
  startDate = null,
  routePlan = null,
  pace = "BALANCED",
  notes = "",
  retryFeedback = "",
}) {
  const interestSummary = constraints.interestCounts.length
    ? constraints.interestCounts.map((i) => `${i.interest} (${i.count}/${constraints.memberCount} members)`).join(", ")
    : "general sightseeing and local culture";

  const startDateLine = startDate
    ? `- Start Date: ${new Date(startDate).toISOString().slice(0, 10)}`
    : "- Start Date: Not fixed yet";

  const altitudeLine = destination.maxAltitudeM
    ? `- Max Altitude: ${destination.maxAltitudeM} m`
    : "- Max Altitude: Lowland / not specified";

  const notesSection = notes ? `\nAdditional group notes:\n${notes}\n` : "";
  const retrySection = retryFeedback
    ? `\nIMPORTANT — Your previous output failed validation:\n${retryFeedback}\nReturn a corrected JSON object only.\n`
    : "";

  return `Plan a ${constraints.totalDays}-day group trip itinerary for "${groupName}".

Destination:
- Name: ${destination.name}
- Region: ${destination.region}
- Description: ${destination.description || "N/A"}
- Coordinates: ${destination.latitude}, ${destination.longitude}
${altitudeLine}
- Typical Duration: ${destination.durationDays} days
- Typical Budget: NPR ${destination.estimatedBudget} per person
- Difficulty: ${destination.difficulty}
- Best Seasons: ${(destination.bestSeasons || []).join(", ") || "N/A"}
- Tags: ${(destination.tags || []).join(", ") || "N/A"}

Group Constraints:
- Group Size: ${constraints.memberCount} traveler(s)
- Total Trip Days: ${constraints.totalDays} (MUST return exactly ${constraints.totalDays} days)
- Max Budget per Person: NPR ${constraints.budgetLimit} (keep total estimatedCostPerPerson <= ${constraints.budgetLimit} if feasible)
- Easiest Member Difficulty Limit: ${constraints.difficultyLimit}
- Shared Interests: ${interestSummary}
- Target Season/Month: ${constraints.preferredSeason || "Flexible"}
${startDateLine}
- Pace: ${pace} — ${PACE_GUIDANCE[pace] || PACE_GUIDANCE.BALANCED}

Route Info:
${formatRoutePlanSection(routePlan)}
${notesSection}
Required JSON shape (exact keys):
{
  "estimatedCostPerPerson": <integer NPR total per person>,
  "tips": ["<short practical tip>", "..."],
  "days": [
    {
      "dayNumber": 1,
      "title": "<short day title>",
      "summary": "<1-2 sentence overview>",
      "items": [
        {
          "order": 1,
          "startTime": "07:00",
          "title": "<activity title>",
          "description": "<concise practical details>",
          "category": "<one of: ${ITEM_CATEGORIES.join(" | ")}>",
          "durationMin": 120,
          "estimatedCost": 500,
          "latitude": ${destination.latitude},
          "longitude": ${destination.longitude}
        }
      ]
    }
  ]
}

Strict rules:
- "days" must contain exactly ${constraints.totalDays} entries numbered 1 through ${constraints.totalDays}.
- Each day must have at least 1 item with "order" starting at 1 and increasing sequentially.
- "startTime" must be 24-hour "HH:MM" format (e.g. "06:30", "14:00") or null.
- "category" must be strictly one of: ${ITEM_CATEGORIES.join(", ")}.
- "estimatedCost" must be a non-negative integer in NPR per person (0 for free activities).
- "durationMin" must be a non-negative integer between 0 and 1440 (or null).
- Include 4 to 8 helpful, Nepal-specific "tips" (permits, packing, altitude, weather, cash/ATMs, local etiquette).
- Include accurate approximate latitude/longitude coordinates when known, otherwise null.
- Make sure estimatedCostPerPerson matches the realistic sum of all item estimatedCost values.${retrySection}`;
}

