const DIFFICULTY_LEVEL = { EASY: 1, MODERATE: 2, HARD: 3 };
const LEVEL_TO_DIFFICULTY = { 1: "EASY", 2: "MODERATE", 3: "HARD" };

const MONTH_NAMES = [
  "JANUARY",
  "FEBRUARY",
  "MARCH",
  "APRIL",
  "MAY",
  "JUNE",
  "JULY",
  "AUGUST",
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER",
];

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function toUtcMidnight(value) {
  if (value === null || value === undefined || value === "") return null;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

/**
 * Computes inclusive calendar day count between startDate and endDate (UTC).
 */
export function computeDateRangeDays(startDate, endDate) {
  const start = toUtcMidnight(startDate);
  const end = toUtcMidnight(endDate);
  if (!start || !end || end < start) return null;
  return Math.floor((end.getTime() - start.getTime()) / MS_PER_DAY) + 1;
}

/**
 * Produces an array of UTC midnight Dates (or nulls) for each day of the trip.
 */
export function computeDayDates(startDate, totalDays) {
  const start = startDate ? toUtcMidnight(startDate) : null;
  return Array.from({ length: totalDays }, (_, i) =>
    start ? new Date(start.getTime() + i * MS_PER_DAY) : null
  );
}

/**
 * Aggregates individual member preferences into group-level constraints
 * for itinerary generation. Pure function (no DB access).
 *
 * @param {Array<{
 *   budget: number,
 *   difficulty: "EASY" | "MODERATE" | "HARD",
 *   maxDurationDays: number,
 *   interests?: string[],
 *   preferredSeason?: string | null
 * }>} preferences
 * @param {{
 *   startDate?: Date | string | null,
 *   endDate?: Date | string | null,
 *   destinationDurationDays?: number | null
 * }} [options]
 */
export function aggregatePreferences(
  preferences,
  { startDate = null, endDate = null, destinationDurationDays = null } = {}
) {
  if (!Array.isArray(preferences) || preferences.length === 0) {
    throw new Error("At least one member preference is required");
  }

  const budgetLimit = Math.min(...preferences.map((p) => p.budget));
  const maxDurationDays = Math.min(...preferences.map((p) => p.maxDurationDays));

  const easiestLevel = Math.min(
    ...preferences.map((p) => DIFFICULTY_LEVEL[p.difficulty] ?? DIFFICULTY_LEVEL.EASY)
  );
  const difficultyLimit = LEVEL_TO_DIFFICULTY[easiestLevel];

  // Count interests across members (case-insensitive normalization, trimmed)
  const interestCountMap = new Map();
  for (const pref of preferences) {
    const seen = new Set();
    for (const raw of pref.interests || []) {
      const normalized = String(raw).trim().toLowerCase();
      if (!normalized || seen.has(normalized)) continue;
      seen.add(normalized);
      interestCountMap.set(normalized, (interestCountMap.get(normalized) || 0) + 1);
    }
  }

  const interestCounts = [...interestCountMap.entries()]
    .map(([interest, count]) => ({ interest, count }))
    .sort((a, b) => b.count - a.count || a.interest.localeCompare(b.interest));

  const interests = interestCounts.map((entry) => entry.interest);

  // Season: prefer group startDate month; otherwise most common member preferredSeason
  const startUtc = startDate ? toUtcMidnight(startDate) : null;
  let preferredSeason = startUtc ? MONTH_NAMES[startUtc.getUTCMonth()] : null;

  if (!preferredSeason) {
    const seasonCountMap = new Map();
    for (const pref of preferences) {
      if (!pref.preferredSeason) continue;
      const season = String(pref.preferredSeason).trim().toUpperCase();
      if (!season) continue;
      seasonCountMap.set(season, (seasonCountMap.get(season) || 0) + 1);
    }
    const sortedSeasons = [...seasonCountMap.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
    );
    preferredSeason = sortedSeasons[0]?.[0] ?? null;
  }

  // Determine trip duration
  const dateRangeDays = computeDateRangeDays(startDate, endDate);
  let totalDays;
  let durationSource;

  if (dateRangeDays !== null) {
    totalDays = dateRangeDays;
    durationSource = "group_dates";
  } else if (Number.isInteger(destinationDurationDays) && destinationDurationDays > 0) {
    totalDays = destinationDurationDays;
    durationSource = "destination";
  } else {
    totalDays = maxDurationDays;
    durationSource = "preferences";
  }

  return {
    memberCount: preferences.length,
    budgetLimit,
    maxDurationDays,
    difficultyLimit,
    interests,
    interestCounts,
    preferredSeason,
    totalDays,
    durationSource,
  };
}
