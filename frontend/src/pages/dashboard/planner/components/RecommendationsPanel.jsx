import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  Compass,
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
  Vote,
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

export const RecommendationsPanel = ({
  group,
  isOwner,
  hasRequested = false,
  onRequest,
}) => {
  const members = group?.members || [];
  const pendingMembers = members.filter((m) => !m.preference);
  const allReady = members.length > 0 && pendingMembers.length === 0;

  const [lambda, setLambda] = useState(0.5);
  const [showExcluded, setShowExcluded] = useState(false);

  const { data, refetch, isLoading, isError, error } = useGroupRecommendations(
    group?.id,
    { limit: 3, lambda },
    { enabled: Boolean(allReady && hasRequested) },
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

  // 2. Ready to generate — waiting for explicit "Get Recommendation" click
  if (!hasRequested) {
    return (
      <div
        className="rounded-3xl border p-8 sm:p-10 text-center space-y-5"
        style={{
          backgroundColor: "var(--theme-surface-solid)",
          borderColor: "var(--theme-border)",
        }}
      >
        <div
          className="h-14 w-14 mx-auto rounded-2xl flex items-center justify-center"
          style={{
            backgroundColor: "var(--theme-elevated)",
            color: "var(--theme-border-highlight)",
          }}
        >
          <Compass className="h-7 w-7" />
        </div>
        <div className="space-y-1.5 max-w-md mx-auto">
          <h2
            className="text-lg font-black"
            style={{ color: "var(--theme-text-main)" }}
          >
            All {members.length} travelers are ready!
          </h2>
          <p
            className="text-xs leading-relaxed"
            style={{ color: "var(--theme-text-muted)" }}
          >
            Every member&apos;s budget, duration, difficulty, and interests are
            saved. Click below to run the group recommendation engine and view
            your top destination matches.
          </p>
        </div>
        <Button
          type="button"
          onClick={onRequest}
          className="rounded-xl font-bold text-xs px-6 h-10 cursor-pointer transition-all hover:brightness-95 active:scale-95"
          style={{
            backgroundColor: "var(--theme-btn-bg, #c8ff00)",
            color: "var(--theme-btn-text, #06110d)",
          }}
        >
          <Compass className="h-4 w-4 mr-1.5" />
          Get Recommendation
        </Button>
      </div>
    );
  }

  // 3. Loading skeleton state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full rounded-3xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[420px] w-full rounded-3xl" />
          ))}
        </div>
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
            <Compass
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

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full md:w-auto">
          <Button
            asChild
            className="rounded-xl font-bold text-xs cursor-pointer shrink-0"
            style={{
              backgroundColor: "var(--theme-btn-bg, #c8ff00)",
              color: "var(--theme-btn-text, #06110d)",
            }}
          >
            <Link to={`/dashboard/planner/${group?.id}/vote`}>
              <Vote className="h-3.5 w-3.5 mr-1.5" />
              Vote on Matches
            </Link>
          </Button>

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendations.map((item, idx) => {
            const dest = item.destination;
            const diff = DIFFICULTY_STYLES[dest.difficulty] || DIFFICULTY_STYLES.EASY;
            const isSelected = group?.destinationId === dest.id;
            const isThisSelecting = isSelecting && selectingVars?.destinationId === dest.id;

            return (
              <article
                key={dest.id}
                className="group rounded-3xl border overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-sm hover:shadow-xl"
                style={{
                  backgroundColor: "var(--theme-surface-solid)",
                  borderColor: isSelected
                    ? "var(--theme-border-highlight)"
                    : "var(--theme-border)",
                  boxShadow: "var(--theme-card-shadow)",
                }}
              >
                <div>
                  {/* Cover Image */}
                  <div
                    className="relative h-48 w-full overflow-hidden"
                    style={{ backgroundColor: "var(--theme-elevated)" }}
                  >
                    {dest.imageUrl ? (
                      <img
                        src={dest.imageUrl}
                        alt={dest.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Mountain
                          className="h-9 w-9 opacity-30"
                          style={{ color: "var(--theme-text-muted)" }}
                        />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />

                    {/* Rank, Difficulty & Match Score */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-xs font-black shadow"
                          style={{
                            backgroundColor: "var(--theme-btn-bg, #c8ff00)",
                            color: "var(--theme-btn-text, #06110d)",
                          }}
                        >
                          #{idx + 1}
                        </span>
                        <Badge
                          className="text-[10px] font-extrabold uppercase px-2 py-0.5 backdrop-blur-md"
                          style={{
                            backgroundColor: diff.bg,
                            color: diff.color,
                            border: `1px solid ${diff.border}`,
                          }}
                        >
                          {dest.difficulty}
                        </Badge>
                      </div>

                      <span className="text-[11px] font-black px-2.5 py-1 rounded-full bg-black/60 text-white backdrop-blur-md border border-white/15">
                        {Math.round(item.groupScore * 100)}% match
                      </span>
                    </div>

                    {/* Region pill */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-white bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 truncate">
                        <MapPin className="h-3 w-3 shrink-0 text-emerald-400" />
                        <span className="truncate">{dest.region}</span>
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 space-y-3">
                    <div>
                      <h3
                        className="text-base font-extrabold tracking-tight line-clamp-1"
                        style={{ color: "var(--theme-text-main)" }}
                      >
                        {dest.name}
                      </h3>
                      {dest.description && (
                        <p
                          className="text-xs leading-relaxed line-clamp-2 mt-1.5"
                          style={{ color: "var(--theme-text-muted)" }}
                        >
                          {dest.description}
                        </p>
                      )}
                    </div>

                    {/* Budget, Duration & Group Fairness Breakdown */}
                    <div
                      className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold pt-1"
                      style={{ color: "var(--theme-text-main)" }}
                    >
                      <div className="flex items-center gap-3">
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
                          {dest.durationDays}d
                        </span>
                      </div>

                      <span
                        className="text-[10px] font-semibold"
                        style={{ color: "var(--theme-text-muted)" }}
                      >
                        Avg {Math.round(item.average * 100)}% · Min{" "}
                        {Math.round(item.leastMisery * 100)}%
                      </span>
                    </div>

                    {/* Member Similarity Breakdown */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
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
                            <strong style={{ color: "var(--theme-text-main)" }}>
                              {Math.round(m.similarity * 100)}%
                            </strong>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                {isOwner && (
                  <div
                    className="px-5 pb-5 pt-3 border-t"
                    style={{ borderColor: "var(--theme-border-subtle)" }}
                  >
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
                      className="w-full h-9 rounded-xl font-bold text-xs cursor-pointer"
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
                  </div>
                )}
              </article>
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
