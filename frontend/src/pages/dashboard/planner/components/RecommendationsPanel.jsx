import { useState } from "react";
import { toast } from "sonner";
import {
  Sparkles,
  Check,
  MapPin,
  Clock,
  Wallet,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Users,
  Loader2,
  Mountain,
} from "lucide-react";
import { useGroupRecommendations } from "@/hooks/useRecommendations";
import { useSelectDestination } from "@/hooks/useGroup";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const DIFFICULTY_STYLES = {
  EASY: {
    bg: "rgba(34,197,94,0.12)",
    color: "#22c55e",
    border: "rgba(34,197,94,0.3)",
  },
  MODERATE: {
    bg: "rgba(234,179,8,0.12)",
    color: "#eab308",
    border: "rgba(234,179,8,0.3)",
  },
  HARD: {
    bg: "rgba(239,68,68,0.12)",
    color: "#ef4444",
    border: "rgba(239,68,68,0.3)",
  },
};

const formatBreach = (breach) => {
  if (breach.criterion === "budget") {
    return `${breach.name}: budget limit NPR ${Number(breach.limit).toLocaleString()} (needs NPR ${Number(breach.value).toLocaleString()})`;
  }
  if (breach.criterion === "duration") {
    return `${breach.name}: max ${breach.limit}d (needs ${breach.value}d)`;
  }
  return `${breach.name}: max difficulty ${breach.limit} (trip is ${breach.value})`;
};

export const RecommendationsPanel = ({ group, isOwner }) => {
  const members = group?.members || [];
  const pendingMembers = members.filter((m) => !m.preference);
  const allReady = members.length > 0 && pendingMembers.length === 0;

  const [lambda, setLambda] = useState(0.5);
  const [showExcluded, setShowExcluded] = useState(false);

  const { data, refetch, isLoading, isError, error } = useGroupRecommendations(
    group?.id,
    { limit: 10, lambda },
    { enabled: allReady },
  );

  const {
    mutate: selectDestination,
    isPending: isSelecting,
    variables: selectingVars,
  } = useSelectDestination({
    onSuccess: () => toast.success("Trip destination selected!"),
    onError: (err) =>
      toast.error(err?.message || "Failed to select destination"),
  });

  // 1. Waiting for all group members to submit preferences
  if (!allReady) {
    return (
      <div
        className="rounded-3xl border p-6 space-y-4"
        style={{
          backgroundColor: "var(--theme-surface-solid)",
          borderColor: "var(--theme-border)",
        }}
      >
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-2xl bg-amber-500/10 flex items-center justify-center shrink-0">
            <Users className="h-5 w-5 text-amber-500" />
          </div>
          <div>
            <h2
              className="text-base font-extrabold"
              style={{ color: "var(--theme-text-main)" }}
            >
              Waiting for all members to submit preferences
            </h2>
            <p
              className="text-xs mt-1"
              style={{ color: "var(--theme-text-muted)" }}
            >
              Recommendations unlock once every traveler in the group submits
              their budget, duration, difficulty, and interests.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          {pendingMembers.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between px-4 py-2.5 rounded-2xl border"
              style={{
                backgroundColor: "var(--theme-elevated)",
                borderColor: "var(--theme-border-subtle)",
              }}
            >
              <span
                className="text-xs font-bold truncate"
                style={{ color: "var(--theme-text-main)" }}
              >
                {m.user?.name || m.user?.email}
              </span>
              <span className="text-[11px] font-semibold text-amber-500 shrink-0 ml-2">
                Pending
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 2. Loading skeleton state
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-3xl" />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-36 w-full rounded-3xl" />
        ))}
      </div>
    );
  }

  // 3. Error state
  if (isError) {
    return (
      <div
        className="rounded-3xl border p-8 text-center space-y-3"
        style={{
          backgroundColor: "var(--theme-surface-solid)",
          borderColor: "var(--theme-border)",
        }}
      >
        <AlertTriangle className="h-8 w-8 text-red-400 mx-auto" />
        <div>
          <h2
            className="text-base font-bold"
            style={{ color: "var(--theme-text-main)" }}
          >
            Could not load recommendations
          </h2>
          <p
            className="text-xs mt-1"
            style={{ color: "var(--theme-text-muted)" }}
          >
            {error?.message ||
              "Something went wrong while generating group matches."}
          </p>
        </div>
        <Button
          onClick={() => refetch()}
          size="sm"
          variant="outline"
          className="rounded-xl cursor-pointer"
        >
          Retry
        </Button>
      </div>
    );
  }

  const recommendations = data?.recommendations || [];
  const excluded = data?.excluded || [];

  // 4. Main Recommendations UI
  return (
    <div className="space-y-6">
      {/* Header & Fairness Slider */}
      <div
        className="rounded-3xl border p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
        style={{
          backgroundColor: "var(--theme-surface-solid)",
          borderColor: "var(--theme-border)",
        }}
      >
        <div>
          <div className="flex items-center gap-2">
            <Sparkles
              className="h-4 w-4"
              style={{ color: "var(--theme-border-highlight)" }}
            />
            <h2
              className="text-lg font-black"
              style={{ color: "var(--theme-text-main)" }}
            >
              Smart Group Matches
            </h2>
          </div>
          <p
            className="text-xs mt-1"
            style={{ color: "var(--theme-text-muted)" }}
          >
            {data?.eligibleCount ?? 0} matching · {data?.excludedCount ?? 0}{" "}
            excluded out of {data?.totalDestinations ?? 0} destinations
          </p>
        </div>

        <div
          className="w-full md:w-72 p-3.5 rounded-2xl border space-y-2"
          style={{
            backgroundColor: "var(--theme-elevated)",
            borderColor: "var(--theme-border-subtle)",
          }}
        >
          <div className="flex items-center justify-between text-xs font-bold">
            <span style={{ color: "var(--theme-text-main)" }}>
              Fairness Weight (λ)
            </span>
            <span style={{ color: "var(--theme-primary)" }}>
              {lambda.toFixed(1)}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={lambda}
            onChange={(e) => setLambda(Number(e.target.value))}
            className="w-full accent-lime-400 cursor-pointer"
          />
          <div
            className="flex justify-between text-[10px] font-semibold"
            style={{ color: "var(--theme-text-muted)" }}
          >
            <span>0 = Pure Average</span>
            <span>1 = Least Misery</span>
          </div>
        </div>
      </div>

      {/* Empty state if every destination breached at least one member's limit */}
      {recommendations.length === 0 ? (
        <div
          className="rounded-3xl border p-10 text-center space-y-2"
          style={{
            backgroundColor: "var(--theme-surface-solid)",
            borderColor: "var(--theme-border)",
          }}
        >
          <Mountain
            className="h-8 w-8 mx-auto opacity-40"
            style={{ color: "var(--theme-text-muted)" }}
          />
          <h3
            className="text-sm font-bold"
            style={{ color: "var(--theme-text-main)" }}
          >
            No destinations satisfy all group constraints
          </h3>
          <p
            className="text-xs max-w-md mx-auto"
            style={{ color: "var(--theme-text-muted)" }}
          >
            Check the excluded destinations below to see which budget, duration,
            or difficulty limit filtered them out.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {recommendations.map((item, idx) => {
            const dest = item.destination;
            const diff = DIFFICULTY_STYLES[dest.difficulty] || DIFFICULTY_STYLES.EASY;
            const isSelected = group?.destinationId === dest.id;
            const isThisSelecting = isSelecting && selectingVars?.destinationId === dest.id;
            return (
              <div
                key={dest.id}
                className="rounded-3xl border p-5 transition-all flex flex-col md:flex-row gap-5"
                style={{
                  backgroundColor: "var(--theme-surface-solid)",
                  borderColor: isSelected
                    ? "var(--theme-border-highlight)"
                    : "var(--theme-border)",
                }}
              >
                {/* Thumbnail */}
                <div
                  className="w-full md:w-44 h-36 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center relative"
                  style={{ backgroundColor: "var(--theme-elevated)" }}
                >
                  {dest.imageUrl ? (
                    <img
                      src={dest.imageUrl}
                      alt={dest.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <MapPin
                      className="h-8 w-8 opacity-40"
                      style={{ color: "var(--theme-text-muted)" }}
                    />
                  )}
                  <span
                    className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-xs font-black shadow"
                    style={{
                      backgroundColor: "var(--theme-btn-bg, #c8ff00)",
                      color: "var(--theme-btn-text, #06110d)",
                    }}
                  >
                    #{idx + 1}
                  </span>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center flex-wrap gap-2">
                        <h3
                          className="text-base font-extrabold truncate"
                          style={{ color: "var(--theme-text-main)" }}
                        >
                          {dest.name}
                        </h3>
                        <Badge
                          className="text-[10px] font-bold uppercase px-2 py-0.5"
                          style={{
                            backgroundColor: diff.bg,
                            color: diff.color,
                            border: `1px solid ${diff.border}`,
                          }}
                        >
                          {dest.difficulty}
                        </Badge>
                      </div>
                      <p
                        className="text-xs mt-0.5 flex items-center gap-1"
                        style={{ color: "var(--theme-text-muted)" }}
                      >
                        <MapPin className="h-3 w-3 shrink-0" />
                        {dest.region}
                      </p>
                    </div>

                    {/* Score Summary */}
                    <div className="flex items-center gap-2 shrink-0">
                      <div
                        className="px-3 py-1.5 rounded-2xl border text-right"
                        style={{
                          backgroundColor: "var(--theme-elevated)",
                          borderColor: "var(--theme-border-subtle)",
                        }}
                      >
                        <div
                          className="text-sm font-black"
                          style={{ color: "var(--theme-primary)" }}
                        >
                          {Math.round(item.groupScore * 100)}% match
                        </div>
                        <div
                          className="text-[10px]"
                          style={{ color: "var(--theme-text-muted)" }}
                        >
                          Avg {Math.round(item.average * 100)}% · Min{" "}
                          {Math.round(item.leastMisery * 100)}%
                        </div>
                      </div>
                    </div>
                  </div>

                  {dest.description && (
                    <p
                      className="text-xs line-clamp-2"
                      style={{ color: "var(--theme-text-muted)" }}
                    >
                      {dest.description}
                    </p>
                  )}

                  {/* Specs + Member Breakdown + Owner Action */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
                    <div className="space-y-2">
                      <div
                        className="flex flex-wrap items-center gap-4 text-xs font-semibold"
                        style={{ color: "var(--theme-text-main)" }}
                      >
                        <span className="inline-flex items-center gap-1">
                          <Wallet
                            className="h-3.5 w-3.5"
                            style={{ color: "var(--theme-text-muted)" }}
                          />
                          NPR {Number(dest.estimatedBudget).toLocaleString()}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock
                            className="h-3.5 w-3.5"
                            style={{ color: "var(--theme-text-muted)" }}
                          />
                          {dest.durationDays} days
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {(item.memberScores || []).map((m) => {
                          const isUnhappiest =
                            item.unhappiestMember?.memberId === m.memberId;
                          return (
                            <span
                              key={m.memberId}
                              className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border"
                              style={{
                                backgroundColor: "var(--theme-elevated)",
                                borderColor: isUnhappiest
                                  ? "rgba(245,158,11,0.4)"
                                  : "var(--theme-border-subtle)",
                                color: "var(--theme-text-muted)",
                              }}
                              title={
                                isUnhappiest
                                  ? "Lowest member match (least misery)"
                                  : undefined
                              }
                            >
                              {m.name || "Member"}:{" "}
                              <strong
                                style={{ color: "var(--theme-text-main)" }}
                              >
                                {Math.round(m.similarity * 100)}%
                              </strong>
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {isOwner && (
                      <Button
                        type="button"
                        size="sm"
                        disabled={isSelected || isSelecting}
                        onClick={() =>
                          selectDestination({
                            groupId: group.id,
                            destinationId: dest.id,
                          })
                        }
                        className="rounded-xl font-bold text-xs cursor-pointer shrink-0"
                        style={
                          isSelected
                            ? {
                                backgroundColor: "var(--theme-elevated)",
                                color: "var(--theme-primary)",
                                border:
                                  "1px solid var(--theme-border-highlight)",
                              }
                            : {
                                backgroundColor: "var(--theme-btn-bg, #c8ff00)",
                                color: "var(--theme-btn-text, #06110d)",
                              }
                        }
                      >
                        {isThisSelecting ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                            Selecting...
                          </>
                        ) : isSelected ? (
                          <>
                            <Check className="h-3.5 w-3.5 mr-1.5" />
                            Selected Trip
                          </>
                        ) : (
                          "Choose This Trip"
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Excluded Destinations Collapsible */}
      {excluded.length > 0 && (
        <div
          className="rounded-3xl border overflow-hidden"
          style={{
            backgroundColor: "var(--theme-surface-solid)",
            borderColor: "var(--theme-border)",
          }}
        >
          <button
            type="button"
            onClick={() => setShowExcluded((v) => !v)}
            className="w-full px-6 py-4 flex items-center justify-between text-left cursor-pointer hover:opacity-85 transition-opacity"
          >
            <span
              className="text-xs font-bold"
              style={{ color: "var(--theme-text-muted)" }}
            >
              Excluded Destinations ({excluded.length}) — Filtered by member
              limits
            </span>
            {showExcluded ? (
              <ChevronUp
                className="h-4 w-4"
                style={{ color: "var(--theme-text-muted)" }}
              />
            ) : (
              <ChevronDown
                className="h-4 w-4"
                style={{ color: "var(--theme-text-muted)" }}
              />
            )}
          </button>

          {showExcluded && (
            <div
              className="px-6 pb-5 space-y-2.5 border-t pt-4"
              style={{ borderColor: "var(--theme-border-subtle)" }}
            >
              {excluded.map((item) => (
                <div
                  key={item.destination.id}
                  className="p-3.5 rounded-2xl border space-y-1.5"
                  style={{
                    backgroundColor: "var(--theme-elevated)",
                    borderColor: "var(--theme-border-subtle)",
                  }}
                >
                  <p
                    className="text-xs font-bold"
                    style={{ color: "var(--theme-text-main)" }}
                  >
                    {item.destination.name}
                  </p>
                  <ul
                    className="space-y-0.5 text-[11px]"
                    style={{ color: "var(--theme-text-muted)" }}
                  >
                    {(item.breaches || []).map((b, i) => (
                      <li key={`${b.memberId}-${b.criterion}-${i}`}>
                        • {formatBreach(b)}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RecommendationsPanel;
