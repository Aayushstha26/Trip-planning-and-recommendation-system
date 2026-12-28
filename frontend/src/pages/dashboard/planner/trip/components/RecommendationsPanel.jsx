import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  Lock,
  MapPin,
  Mountain,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Vote,
  Wallet,
  X,
} from "lucide-react";
import { useGroupRecommendations } from "@/hooks/useRecommendations";
import { useSelectDestination } from "@/hooks/useGroup";
import { useCastVote, useWithdrawVote } from "@/hooks/useVotes";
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
    return `${breach.name}: max NPR ${Number(breach.limit).toLocaleString()} (needs NPR ${Number(breach.value).toLocaleString()})`;
  }
  if (breach.criterion === "duration") {
    return `${breach.name}: max ${breach.limit}d (needs ${breach.value}d)`;
  }
  return `${breach.name}: max difficulty ${breach.limit} (trip is ${breach.value})`;
};

function mergeRecommendationsAndVotes(recommendations = [], tally = []) {
  const tallyById = new Map(tally.map((item) => [item.destination.id, item]));
  const seen = new Set();
  const merged = [];

  for (const rec of recommendations) {
    const dest = rec.destination;
    const t = tallyById.get(dest.id);
    seen.add(dest.id);
    merged.push({
      destination: dest,
      groupScore: t?.groupScore ?? rec.groupScore ?? null,
      average: rec.average ?? null,
      leastMisery: rec.leastMisery ?? null,
      memberScores: rec.memberScores || [],
      unhappiestMember: rec.unhappiestMember || null,
      votes: t?.votes ?? 0,
      voters: t?.voters ?? [],
      eligible: t?.eligible ?? true,
    });
  }

  for (const t of tally) {
    if (!seen.has(t.destination.id)) {
      merged.push({
        destination: t.destination,
        groupScore: t.groupScore ?? null,
        average: null,
        leastMisery: null,
        memberScores: [],
        unhappiestMember: null,
        votes: t.votes ?? 0,
        voters: t.voters ?? [],
        eligible: t.eligible ?? true,
      });
    }
  }

  return merged;
}

export const RecommendationsPanel = ({
  group,
  isOwner,
  votesData,
  isVotesLoading,
  isVotesFetching,
  votesError,
  refetchVotes,
  onOpenPreferences,
}) => {
  const members = group?.members || [];
  const pendingMembers = members.filter((m) => !m.preference);
  const allReady = members.length > 0 && pendingMembers.length === 0;

  const [lambda, setLambda] = useState(0.5);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showExcluded, setShowExcluded] = useState(false);
  const [showPastVotes, setShowPastVotes] = useState(false);
  const [expandedMatchIds, setExpandedMatchIds] = useState({});
  const [actionError, setActionError] = useState(null);
  const [activeDestId, setActiveDestId] = useState(null);

  const finalized = Boolean(group?.destination || votesData?.finalized);

  const {
    data: recData,
    refetch: refetchRecs,
    isLoading: isRecLoading,
    isError: isRecError,
    error: recError,
  } = useGroupRecommendations(
    group?.id,
    { limit: 20, lambda },
    { enabled: Boolean(allReady && !finalized) },
  );

  const handleMutationError = (err, fallback) => {
    const message = err?.message || fallback;
    setActionError({ status: err?.status ?? null, message });
    toast.error(message);
  };

  const { mutate: castVote, isPending: isCasting } = useCastVote({
    onMutate: ({ destinationId }) => {
      setActionError(null);
      setActiveDestId(destinationId);
    },
    onSuccess: () => toast.success("Your vote has been recorded!"),
    onError: (err) => handleMutationError(err, "Failed to submit vote"),
    onSettled: () => setActiveDestId(null),
  });

  const { mutate: withdrawVote, isPending: isWithdrawing } = useWithdrawVote({
    onMutate: () => {
      setActionError(null);
      setActiveDestId("withdraw");
    },
    onSuccess: () => toast.success("Your vote was withdrawn."),
    onError: (err) => handleMutationError(err, "Failed to withdraw vote"),
    onSettled: () => setActiveDestId(null),
  });

  const {
    mutate: selectDestination,
    isPending: isSelecting,
    variables: selectingVars,
  } = useSelectDestination({
    onSuccess: () => toast.success("Destination finalized for this trip!"),
    onError: (err) => handleMutationError(err, "Failed to finalize destination"),
  });

  const isMutating = isCasting || isWithdrawing || isSelecting;

  const toggleWhyMatch = (destId) => {
    setExpandedMatchIds((prev) => ({ ...prev, [destId]: !prev[destId] }));
  };

  // ── FINALIZED STATE ──
  if (finalized) {
    const dest = group?.destination;
    const diff = DIFFICULTY_STYLES[dest?.difficulty] || DIFFICULTY_STYLES.EASY;
    const pastTally = votesData?.tally || [];

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div
          className="lg:col-span-8 min-w-0 rounded-2xl border overflow-hidden shadow-sm"
          style={{
            backgroundColor: "var(--theme-surface-solid)",
            borderColor: "var(--theme-border-highlight)",
          }}
        >
          <div className="relative h-52 sm:h-60 w-full overflow-hidden">
            {dest?.imageUrl ? (
              <img
                src={dest.imageUrl}
                alt={dest.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center"
                style={{ backgroundColor: "var(--theme-elevated)" }}
              >
                <Mountain
                  className="h-12 w-12 opacity-30"
                  style={{ color: "var(--theme-text-muted)" }}
                />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/15 pointer-events-none" />

            <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider shadow"
                style={{
                  backgroundColor: "var(--theme-btn-bg, #c8ff00)",
                  color: "var(--theme-btn-text, #06110d)",
                }}
              >
                <Lock className="h-3 w-3" />
                Finalized Trip
              </span>

              {dest?.difficulty && (
                <Badge
                  className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 backdrop-blur-md"
                  style={{
                    backgroundColor: diff.bg,
                    color: diff.color,
                    border: `1px solid ${diff.border}`,
                  }}
                >
                  {dest.difficulty}
                </Badge>
              )}
            </div>

            <div className="absolute bottom-4 left-5 right-5 space-y-1">
              {dest?.region && (
                <p className="text-xs font-semibold text-white/90 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                  {dest.region}
                </p>
              )}
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {dest?.name || "Chosen Destination"}
              </h2>
            </div>
          </div>

          <div className="p-4 space-y-3">
            {dest?.description && (
              <p
                className="text-xs sm:text-sm leading-relaxed"
                style={{ color: "var(--theme-text-muted)" }}
              >
                {dest.description}
              </p>
            )}

            <div
              className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-0.5 text-xs font-bold"
              style={{ color: "var(--theme-text-main)" }}
            >
              {dest?.estimatedBudget != null && (
                <div
                  className="p-2.5 rounded-xl border"
                  style={{
                    backgroundColor: "var(--theme-elevated)",
                    borderColor: "var(--theme-border-subtle)",
                  }}
                >
                  <span
                    className="text-[10px] uppercase block font-semibold"
                    style={{ color: "var(--theme-text-muted)" }}
                  >
                    Est. Budget
                  </span>
                  <span className="inline-flex items-center gap-1 mt-0.5">
                    <Wallet className="h-3.5 w-3.5 opacity-60" />
                    NPR {Number(dest.estimatedBudget).toLocaleString()}
                  </span>
                </div>
              )}
              {dest?.durationDays != null && (
                <div
                  className="p-2.5 rounded-xl border"
                  style={{
                    backgroundColor: "var(--theme-elevated)",
                    borderColor: "var(--theme-border-subtle)",
                  }}
                >
                  <span
                    className="text-[10px] uppercase block font-semibold"
                    style={{ color: "var(--theme-text-muted)" }}
                  >
                    Duration
                  </span>
                  <span className="inline-flex items-center gap-1 mt-0.5">
                    <Clock className="h-3.5 w-3.5 opacity-60" />
                    {dest.durationDays} days
                  </span>
                </div>
              )}
              <div
                className="col-span-2 sm:col-span-1 p-2.5 rounded-xl border"
                style={{
                  backgroundColor: "var(--theme-elevated)",
                  borderColor: "var(--theme-border-subtle)",
                }}
              >
                <span
                  className="text-[10px] uppercase block font-semibold"
                  style={{ color: "var(--theme-text-muted)" }}
                >
                  Dates
                </span>
                <span className="inline-flex items-center gap-1 mt-0.5">
                  <Calendar className="h-3.5 w-3.5 opacity-60" />
                  {group?.startDate
                    ? `${new Date(group.startDate).toLocaleDateString()}${group.endDate ? ` – ${new Date(group.endDate).toLocaleDateString()}` : ""}`
                    : "Flexible"}
                </span>
              </div>
            </div>

            {group?.destinationId && (
              <div className="pt-1">
                <Button
                  asChild
                  size="sm"
                  className="rounded-xl font-bold text-xs cursor-pointer"
                  style={{
                    backgroundColor: "var(--theme-btn-bg, #c8ff00)",
                    color: "var(--theme-btn-text, #06110d)",
                  }}
                >
                  <Link to={`/dashboard/planner/${group.id}/itinerary`}>
                    <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                    {isOwner ? "Plan itinerary" : "View itinerary"}
                    <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Past Results under "See votes" (right sidebar) */}
        <aside className="lg:col-span-4 min-w-0">
          <div
            className="rounded-2xl border overflow-hidden shadow-sm"
            style={{
              backgroundColor: "var(--theme-surface-solid)",
              borderColor: "var(--theme-border)",
            }}
          >
            <button
              type="button"
              onClick={() => setShowPastVotes((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between text-left cursor-pointer hover:opacity-85 transition-opacity"
            >
              <span
                className="text-xs font-extrabold flex items-center gap-2"
                style={{ color: "var(--theme-text-main)" }}
              >
                <Vote className="h-4 w-4 opacity-75" />
                See votes
                {votesData && (
                  <span
                    className="font-semibold"
                    style={{ color: "var(--theme-text-muted)" }}
                  >
                    ({votesData.votedCount}/{votesData.totalMembers})
                  </span>
                )}
              </span>
              {showPastVotes ? (
                <ChevronUp className="h-4 w-4" style={{ color: "var(--theme-text-muted)" }} />
              ) : (
                <ChevronDown className="h-4 w-4" style={{ color: "var(--theme-text-muted)" }} />
              )}
            </button>

            {showPastVotes && (
              <div
                className="px-3 pb-3 pt-2.5 border-t space-y-2"
                style={{ borderColor: "var(--theme-border-subtle)" }}
              >
                {pastTally.length === 0 ? (
                  <p className="text-xs" style={{ color: "var(--theme-text-muted)" }}>
                    No votes were recorded before this trip was finalized.
                  </p>
                ) : (
                  pastTally.map((item) => (
                    <div
                      key={item.destination.id}
                      className="p-2.5 rounded-xl border flex items-start justify-between gap-2"
                      style={{
                        backgroundColor: "var(--theme-elevated)",
                        borderColor: "var(--theme-border-subtle)",
                      }}
                    >
                      <div className="min-w-0">
                        <p
                          className="text-xs font-bold truncate"
                          style={{ color: "var(--theme-text-main)" }}
                        >
                          {item.destination.name}
                        </p>
                        <p
                          className="text-[11px]"
                          style={{ color: "var(--theme-text-muted)" }}
                        >
                          {item.destination.region}
                        </p>
                        {item.voters?.length > 0 && (
                          <p
                            className="text-[11px] mt-1"
                            style={{ color: "var(--theme-text-muted)" }}
                          >
                            {item.voters.map((v) => v.name || `User #${v.userId}`).join(", ")}
                          </p>
                        )}
                      </div>
                      <span
                        className="text-xs font-extrabold px-2 py-0.5 rounded-lg shrink-0"
                        style={{
                          backgroundColor: "var(--theme-surface)",
                          color: "var(--theme-text-main)",
                        }}
                      >
                        {item.votes} {item.votes === 1 ? "vote" : "votes"}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    );
  }

  // ── PENDING PREFERENCES (Before recommendations & voting unlock) ──
  if (!allReady) {
    return (
      <div
        className="rounded-2xl border p-6 space-y-4"
        style={{
          backgroundColor: "var(--theme-surface-solid)",
          borderColor: "var(--theme-border)",
        }}
      >
        <div className="space-y-1">
          <h3
            className="text-sm font-extrabold"
            style={{ color: "var(--theme-text-main)" }}
          >
            Waiting for all members&apos; preferences
          </h3>
          <p className="text-xs" style={{ color: "var(--theme-text-muted)" }}>
            Recommendations and voting unlock once everyone submits their
            budget, duration, difficulty, and interests.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {pendingMembers.map((m) => (
            <span
              key={m.id}
              className="text-xs font-semibold px-3 py-1 rounded-full border text-amber-600 dark:text-amber-400"
              style={{
                backgroundColor: "var(--theme-elevated)",
                borderColor: "var(--theme-border-subtle)",
              }}
            >
              {m.user?.name || m.user?.email} (Pending)
            </span>
          ))}
        </div>

        {onOpenPreferences && (
          <Button
            type="button"
            size="sm"
            onClick={onOpenPreferences}
            className="rounded-xl font-bold text-xs cursor-pointer"
            style={{
              backgroundColor: "var(--theme-btn-bg, #c8ff00)",
              color: "var(--theme-btn-text, #06110d)",
            }}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 mr-1.5" />
            Go to Preferences
          </Button>
        )}
      </div>
    );
  }

  // ── LOADING STATE ──
  if (isRecLoading || isVotesLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-full rounded-xl" />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-36 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  // ── ERROR STATE (400 / 403 / 404 / 409) ──
  const queryError = votesError || (isRecError ? recError : null);
  if (queryError) {
    const is409 = queryError.status === 409;
    return (
      <div
        className="rounded-2xl border p-6 text-center space-y-3"
        style={{
          backgroundColor: "var(--theme-surface-solid)",
          borderColor: "var(--theme-border)",
        }}
      >
        <AlertTriangle className="h-7 w-7 text-red-400 mx-auto" />
        <div className="space-y-1">
          {queryError.status && (
            <span className="inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-red-500/10 text-red-500">
              Error {queryError.status}
            </span>
          )}
          <h3
            className="text-sm font-bold"
            style={{ color: "var(--theme-text-main)" }}
          >
            Could not load destinations
          </h3>
          <p className="text-xs" style={{ color: "var(--theme-text-muted)" }}>
            {queryError.message || "Unable to fetch matches and votes."}
          </p>
        </div>
        <div className="flex items-center justify-center gap-2">
          {is409 && onOpenPreferences && (
            <Button
              type="button"
              size="sm"
              onClick={onOpenPreferences}
              className="rounded-xl font-bold text-xs cursor-pointer"
              style={{
                backgroundColor: "var(--theme-btn-bg, #c8ff00)",
                color: "var(--theme-btn-text, #06110d)",
              }}
            >
              Go to Preferences
            </Button>
          )}
          <Button
            type="button"
            onClick={() => {
              refetchRecs();
              if (refetchVotes) refetchVotes();
            }}
            size="sm"
            variant="outline"
            className="rounded-xl text-xs font-bold cursor-pointer"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const options = mergeRecommendationsAndVotes(
    recData?.recommendations,
    votesData?.tally,
  );
  const excluded = recData?.excluded || [];
  const votedCount = votesData?.votedCount ?? 0;
  const totalMembers = votesData?.totalMembers ?? members.length;
  const notVoted = votesData?.notVoted || [];

  return (
    <div className="space-y-4">
      {/* Inline mutation error banner (400 / 403 / 404 / 409) */}
      {actionError && (
        <div className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-2.5 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2 text-xs text-red-500 font-semibold">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              {actionError.status ? `[${actionError.status}] ` : ""}
              {actionError.message}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-red-500 hover:opacity-75 cursor-pointer"
            aria-label="Dismiss error"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Voting status (how many voted + who hasn't) + Advanced toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span style={{ color: "var(--theme-text-main)" }}>
            {votedCount} of {totalMembers} voted
          </span>
          {notVoted.length > 0 ? (
            <span
              className="font-medium"
              style={{ color: "var(--theme-text-muted)" }}
            >
              · Waiting on:{" "}
              {notVoted
                .map((m) => m.name || `User #${m.userId}`)
                .join(", ")}
            </span>
          ) : (
            totalMembers > 0 && (
              <span className="font-semibold text-emerald-500">
                · Everyone voted
              </span>
            )
          )}
          <button
            type="button"
            disabled={isVotesFetching}
            onClick={() => refetchVotes && refetchVotes()}
            className="p-1 rounded-lg hover:opacity-80 cursor-pointer disabled:opacity-40"
            style={{ color: "var(--theme-text-muted)" }}
            title="Refresh votes"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isVotesFetching ? "animate-spin" : ""}`}
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg border cursor-pointer transition-opacity hover:opacity-85"
          style={{
            backgroundColor: "var(--theme-elevated)",
            borderColor: "var(--theme-border-subtle)",
            color: "var(--theme-text-main)",
          }}
        >
          <SlidersHorizontal className="h-3 w-3" />
          Advanced
          {showAdvanced ? (
            <ChevronUp className="h-3 w-3" />
          ) : (
            <ChevronDown className="h-3 w-3" />
          )}
        </button>
      </div>

      {/* Collapsible Advanced: Fairness Slider */}
      {showAdvanced && (
        <div
          className="p-4 rounded-2xl border space-y-2"
          style={{
            backgroundColor: "var(--theme-elevated)",
            borderColor: "var(--theme-border-subtle)",
          }}
        >
          <div className="flex items-center justify-between text-xs font-bold">
            <span style={{ color: "var(--theme-text-main)" }}>
              Fairness Balance (λ)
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
            className="flex justify-between gap-2 text-[10px] font-semibold"
            style={{ color: "var(--theme-text-muted)" }}
          >
            <span>Favor group average</span>
            <span className="text-right">Protect the least happy member</span>
          </div>
        </div>
      )}

      {/* Empty State */}
      {options.length === 0 ? (
        <div
          className="rounded-2xl border p-8 text-center space-y-2"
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
            Check excluded destinations below or reopen Preferences to adjust
            budget, duration, or difficulty.
          </p>
        </div>
      ) : (
        /* Unified List of Destination Cards */
        <div className="space-y-2.5">
          {options.map((item) => {
            const dest = item.destination;
            const isMyVote = votesData?.myVoteDestinationId === dest.id;
            const isIneligible = item.eligible === false;
            const isVotingThis =
              (isCasting && activeDestId === dest.id) ||
              (isWithdrawing && activeDestId === "withdraw" && isMyVote);
            const isFinalizingThis =
              isSelecting && selectingVars?.destinationId === dest.id;
            const whyOpen = Boolean(expandedMatchIds[dest.id]);

            return (
              <div
                key={dest.id}
                className="rounded-2xl border p-3.5 transition-all space-y-2.5"
                style={{
                  backgroundColor: "var(--theme-surface-solid)",
                  borderColor: isMyVote
                    ? "var(--theme-border-highlight)"
                    : "var(--theme-border)",
                }}
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Small Thumbnail */}
                  <div
                    className="w-full sm:w-28 h-28 rounded-xl overflow-hidden shrink-0 flex items-center justify-center relative"
                    style={{ backgroundColor: "var(--theme-elevated)" }}
                  >
                    {dest.imageUrl ? (
                      <img
                        src={dest.imageUrl}
                        alt={dest.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Mountain
                        className="h-7 w-7 opacity-35"
                        style={{ color: "var(--theme-text-muted)" }}
                      />
                    )}
                  </div>

                  {/* Main Info + Actions */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3
                            className="text-sm sm:text-base font-extrabold truncate"
                            style={{ color: "var(--theme-text-main)" }}
                          >
                            {dest.name}
                          </h3>
                          {isIneligible && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                              No longer fits everyone
                            </span>
                          )}
                        </div>

                        <div
                          className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs"
                          style={{ color: "var(--theme-text-muted)" }}
                        >
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 shrink-0" />
                            {dest.region}
                          </span>
                          {dest.estimatedBudget != null && (
                            <span className="inline-flex items-center gap-1 font-semibold" style={{ color: "var(--theme-text-main)" }}>
                              <Wallet className="h-3 w-3 opacity-60" />
                              NPR {Number(dest.estimatedBudget).toLocaleString()}
                            </span>
                          )}
                          {dest.durationDays != null && (
                            <span className="inline-flex items-center gap-1 font-semibold" style={{ color: "var(--theme-text-main)" }}>
                              <Clock className="h-3 w-3 opacity-60" />
                              {dest.durationDays} days
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Match % + Vote Count */}
                      <div className="flex items-center gap-2 shrink-0">
                        {item.groupScore != null && (
                          <span
                            className="text-xs font-extrabold px-2.5 py-1 rounded-xl border"
                            style={{
                              backgroundColor: "var(--theme-elevated)",
                              borderColor: "var(--theme-border-subtle)",
                              color: "var(--theme-primary)",
                            }}
                          >
                            {Math.round(item.groupScore * 100)}% match
                          </span>
                        )}
                        <span
                          className="text-xs font-bold px-2.5 py-1 rounded-xl"
                          style={{
                            backgroundColor: "var(--theme-elevated)",
                            color: "var(--theme-text-main)",
                          }}
                        >
                          {item.votes} {item.votes === 1 ? "vote" : "votes"}
                        </span>
                      </div>
                    </div>

                    {/* Voter Names + Buttons Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        {item.voters.length > 0 ? (
                          item.voters.map((voter) => (
                            <span
                              key={voter.userId}
                              className="text-[11px] font-semibold px-2 py-0.5 rounded-full border"
                              style={{
                                backgroundColor: "var(--theme-elevated)",
                                borderColor: "var(--theme-border-subtle)",
                                color: "var(--theme-text-main)",
                              }}
                            >
                              {voter.name || `User #${voter.userId}`}
                            </span>
                          ))
                        ) : (
                          <span
                            className="text-[11px]"
                            style={{ color: "var(--theme-text-muted)" }}
                          >
                            No votes yet
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {item.memberScores.length > 0 && (
                          <button
                            type="button"
                            onClick={() => toggleWhyMatch(dest.id)}
                            className="text-[11px] font-bold hover:underline cursor-pointer inline-flex items-center gap-0.5"
                            style={{ color: "var(--theme-text-muted)" }}
                          >
                            Why this match?
                            {whyOpen ? (
                              <ChevronUp className="h-3 w-3" />
                            ) : (
                              <ChevronDown className="h-3 w-3" />
                            )}
                          </button>
                        )}

                        {isOwner && !isIneligible && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isMutating}
                            onClick={() =>
                              selectDestination({
                                groupId: group.id,
                                destinationId: dest.id,
                              })
                            }
                            className="h-8 rounded-xl font-bold text-[11px] cursor-pointer"
                          >
                            {isFinalizingThis ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin mr-1" />
                                Finalizing...
                              </>
                            ) : (
                              "Finalize destination"
                            )}
                          </Button>
                        )}

                        <Button
                          type="button"
                          size="sm"
                          disabled={isMutating || (!isMyVote && isIneligible)}
                          onClick={() =>
                            isMyVote
                              ? withdrawVote(group.id)
                              : castVote({
                                  groupId: group.id,
                                  destinationId: dest.id,
                                })
                          }
                          variant={isMyVote ? "outline" : "default"}
                          className="h-8 rounded-xl font-bold text-xs cursor-pointer disabled:opacity-50"
                          style={
                            isMyVote
                              ? {
                                  borderColor: "var(--theme-border-highlight)",
                                  color: "var(--theme-text-main)",
                                }
                              : {
                                  backgroundColor:
                                    "var(--theme-btn-bg, #c8ff00)",
                                  color: "var(--theme-btn-text, #06110d)",
                                }
                          }
                        >
                          {isVotingThis ? (
                            <>
                              <Loader2 className="h-3 w-3 animate-spin mr-1" />
                              {isMyVote ? "Withdrawing..." : "Voting..."}
                            </>
                          ) : isMyVote ? (
                            <>
                              <Check className="h-3 w-3 mr-1" />
                              Withdraw vote
                            </>
                          ) : votesData?.myVoteDestinationId ? (
                            "Switch Vote"
                          ) : (
                            "Vote"
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expandable "Why this match?" per-member breakdown */}
                {whyOpen && item.memberScores.length > 0 && (
                  <div
                    className="pt-3 border-t flex flex-wrap items-center gap-2"
                    style={{ borderColor: "var(--theme-border-subtle)" }}
                  >
                    <span
                      className="text-[11px] font-bold"
                      style={{ color: "var(--theme-text-muted)" }}
                    >
                      Per-member match:
                    </span>
                    {item.memberScores.map((m) => {
                      const isUnhappiest =
                        item.unhappiestMember?.memberId === m.memberId;
                      return (
                        <span
                          key={m.memberId}
                          className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border"
                          style={{
                            backgroundColor: "var(--theme-elevated)",
                            borderColor: isUnhappiest
                              ? "rgba(245,158,11,0.45)"
                              : "var(--theme-border-subtle)",
                            color: "var(--theme-text-muted)",
                          }}
                          title={
                            isUnhappiest
                              ? "Least happy member (drives least misery score)"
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
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Excluded Destinations Collapsible */}
      {excluded.length > 0 && (
        <div
          className="rounded-2xl border overflow-hidden"
          style={{
            backgroundColor: "var(--theme-surface-solid)",
            borderColor: "var(--theme-border)",
          }}
        >
          <button
            type="button"
            onClick={() => setShowExcluded((v) => !v)}
            className="w-full px-5 py-3.5 flex items-center justify-between text-left cursor-pointer hover:opacity-85 transition-opacity"
          >
            <span
              className="text-xs font-bold"
              style={{ color: "var(--theme-text-muted)" }}
            >
              Excluded ({excluded.length}) — Filtered by member limits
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
              className="px-5 pb-4 space-y-2 border-t pt-3"
              style={{ borderColor: "var(--theme-border-subtle)" }}
            >
              {excluded.map((item) => (
                <div
                  key={item.destination.id}
                  className="p-3 rounded-xl border space-y-1"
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
