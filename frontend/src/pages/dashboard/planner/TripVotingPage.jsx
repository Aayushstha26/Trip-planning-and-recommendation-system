import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  Compass,
  Loader2,
  Lock,
  MapPin,
  RefreshCw,
  SlidersHorizontal,
  Users,
  Vote,
  X,
} from "lucide-react";
import { useGroupDetails } from "@/hooks/useGroup";
import { useGroupRecommendations } from "@/hooks/useRecommendations";
import { useCastVote, useGroupVotes, useWithdrawVote } from "@/hooks/useVotes";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const formatScore = (score) =>
  score == null ? null : `${Math.round(score * 100)}%`;

function buildVotingOptions(recommendations = [], tally = []) {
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
        votes: t.votes ?? 0,
        voters: t.voters ?? [],
        eligible: t.eligible ?? true,
      });
    }
  }

  return merged;
}

function VotingSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-28 w-full rounded-3xl bg-[#E6F2E9]" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Skeleton className="h-32 w-full rounded-3xl bg-[#E6F2E9]" />
        <Skeleton className="h-32 w-full rounded-3xl bg-[#E6F2E9]" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-72 w-full rounded-3xl bg-[#E6F2E9]" />
        ))}
      </div>
    </div>
  );
}

function ErrorCard({ status, message, groupId, onRetry }) {
  return (
    <div className="rounded-3xl border border-[#0A0F0D]/15 bg-white p-8 sm:p-10 text-center space-y-4 shadow-sm">
      <div className="h-12 w-12 mx-auto rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center">
        <AlertTriangle className="h-6 w-6 text-red-600" />
      </div>
      <div className="space-y-1.5 max-w-lg mx-auto">
        {status && (
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-red-100 text-red-700">
            Error {status}
          </span>
        )}
        <h2 className="text-lg font-extrabold text-[#0A0F0D]">
          Unable to load voting
        </h2>
        <p className="text-sm text-[#3F4D44]">{message}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <Button
          asChild
          variant="outline"
          className="rounded-xl border-[#0A0F0D]/20 text-[#0A0F0D] font-bold text-xs"
        >
          <Link to={`/dashboard/planner/${groupId}`}>
            <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
            Back to Trip
          </Link>
        </Button>
        <Button
          type="button"
          onClick={onRetry}
          className="rounded-xl bg-[#C4FF00] hover:bg-[#b5eb00] text-[#0A0F0D] font-bold text-xs cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
          Retry
        </Button>
      </div>
    </div>
  );
}

export default function TripVotingPage() {
  const { id: groupId } = useParams();
  const [actionError, setActionError] = useState(null);
  const [activeDestId, setActiveDestId] = useState(null);

  const { data: group } = useGroupDetails(groupId, { retry: false });

  const {
    data: votesData,
    isLoading: isVotesLoading,
    isFetching: isVotesFetching,
    isError: isVotesError,
    error: votesError,
    refetch: refetchVotes,
  } = useGroupVotes(groupId);

  const {
    data: recData,
    isLoading: isRecLoading,
    isError: isRecError,
    error: recError,
    refetch: refetchRecs,
  } = useGroupRecommendations(
    groupId,
    { limit: 3, lambda: 0.5 },
    { retry: false },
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
    onSuccess: () => {
      toast.success("Your vote has been recorded!");
    },
    onError: (err) => handleMutationError(err, "Failed to submit vote"),
    onSettled: () => setActiveDestId(null),
  });

  const { mutate: withdrawVote, isPending: isWithdrawing } = useWithdrawVote({
    onMutate: () => {
      setActionError(null);
      setActiveDestId("withdraw");
    },
    onSuccess: () => {
      toast.success("Your vote was withdrawn.");
    },
    onError: (err) => handleMutationError(err, "Failed to withdraw vote"),
    onSettled: () => setActiveDestId(null),
  });

  const isMutating = isCasting || isWithdrawing;
  const isLoading = isVotesLoading || isRecLoading;

  const isPendingPrefs409 =
    recError?.status === 409 ||
    (recError?.message || "").toLowerCase().includes("submit preferences");

  const queryError = isVotesError
    ? votesError
    : isRecError && !isPendingPrefs409
      ? recError
      : null;

  const options = buildVotingOptions(
    recData?.recommendations,
    votesData?.tally,
  );

  const finalized = Boolean(votesData?.finalized);
  const selectedDest =
    group?.destination ||
    options.find((o) => o.destination.id === votesData?.selectedDestinationId)
      ?.destination ||
    null;

  const votedCount = votesData?.votedCount ?? 0;
  const totalMembers = votesData?.totalMembers ?? 0;
  const progressPct =
    totalMembers > 0 ? Math.round((votedCount / totalMembers) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#F2FAF4] text-[#0A0F0D] font-['Outfit',sans-serif]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Navigation & Brand Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <Link
              to={`/dashboard/planner/${groupId}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3F4D44] hover:text-[#0A0F0D] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Trip Workspace
            </Link>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0A0F0D] text-[#C4FF00] text-xs font-extrabold tracking-wide uppercase">
                <Compass className="h-3.5 w-3.5" />
                losttrail
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0A0F0D]">
                {group?.name ? `${group.name} — Vote` : "Group Trip Voting"}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#3F4D44]">
              Vote on your preferred destination. Tallies refresh automatically
              every 10 seconds.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={isVotesFetching}
            onClick={() => {
              refetchVotes();
              refetchRecs();
            }}
            className="self-start sm:self-auto rounded-xl border-[#0A0F0D]/15 bg-white hover:bg-[#E7F5EA] text-[#0A0F0D] font-bold text-xs cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 mr-1.5 ${isVotesFetching ? "animate-spin" : ""}`}
            />
            Refresh Votes
          </Button>
        </div>

        {/* Loading State */}
        {isLoading && <VotingSkeleton />}

        {/* 400 / 403 / 404 / non-preference 409 Error State */}
        {!isLoading && queryError && (
          <ErrorCard
            status={queryError.status}
            message={queryError.message}
            groupId={groupId}
            onRetry={() => {
              refetchVotes();
              refetchRecs();
            }}
          />
        )}

        {/* 409 Pending Preferences State */}
        {!isLoading && !queryError && isPendingPrefs409 && (
          <div className="rounded-3xl border border-[#0A0F0D]/15 bg-white p-8 sm:p-10 text-center space-y-4 shadow-sm">
            <div className="h-14 w-14 mx-auto rounded-2xl bg-[#E7F5EA] border border-[#0A0F0D]/10 flex items-center justify-center">
              <SlidersHorizontal className="h-6 w-6 text-[#0A0F0D]" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Preferences Incomplete (409)
              </span>
              <h2 className="text-xl font-extrabold text-[#0A0F0D]">
                Waiting for everyone&apos;s preferences
              </h2>
              <p className="text-sm text-[#3F4D44]">
                {recError?.message ||
                  "All group members must submit their preferences before recommendations and voting unlock."}
              </p>
            </div>
            <Button
              asChild
              className="rounded-xl bg-[#C4FF00] hover:bg-[#b5eb00] text-[#0A0F0D] font-extrabold text-xs px-5 h-10"
            >
              <Link to={`/dashboard/planner/${groupId}?tab=preferences`}>
                <SlidersHorizontal className="h-3.5 w-3.5 mr-1.5" />
                Go to Preferences Page
              </Link>
            </Button>
          </div>
        )}

        {/* Main Voting Experience */}
        {!isLoading && !queryError && !isPendingPrefs409 && (
          <>
            {/* Inline Mutation Error Banner (400 / 403 / 404 / 409) */}
            {actionError && (
              <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
                  <div className="text-xs sm:text-sm text-red-900">
                    {actionError.status && (
                      <span className="font-extrabold mr-1.5">
                        [{actionError.status}]
                      </span>
                    )}
                    <span className="font-semibold">{actionError.message}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActionError(null)}
                  aria-label="Dismiss error"
                  className="text-red-700 hover:text-red-900 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Finalized Banner */}
            {finalized && (
              <div className="rounded-3xl bg-[#0A0F0D] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
                <div className="flex items-start gap-3.5">
                  <div className="h-11 w-11 rounded-2xl bg-[#C4FF00] text-[#0A0F0D] flex items-center justify-center shrink-0">
                    <Lock className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#C4FF00] text-[#0A0F0D] mb-1">
                      Trip Finalized
                    </span>
                    <h2 className="text-lg sm:text-xl font-extrabold">
                      Chosen Destination:{" "}
                      {selectedDest?.name ||
                        votesData?.selectedDestinationId ||
                        "Selected"}
                    </h2>
                    {selectedDest?.region && (
                      <p className="text-xs text-white/75 flex items-center gap-1 mt-0.5">
                        <MapPin className="h-3.5 w-3.5 text-[#C4FF00]" />
                        {selectedDest.region}
                      </p>
                    )}
                  </div>
                </div>
                <span className="text-xs font-semibold text-white/80 bg-white/10 px-3.5 py-2 rounded-xl self-start sm:self-center">
                  Voting is closed
                </span>
              </div>
            )}

            {/* Summary Row: Progress + Leading Banner */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Voting Progress + Who Hasn't Voted */}
              <div className="lg:col-span-6 rounded-3xl border border-[#0A0F0D]/10 bg-white p-6 space-y-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#0A0F0D]" />
                    <h2 className="text-sm font-extrabold text-[#0A0F0D]">
                      Group Voting Progress
                    </h2>
                  </div>
                  <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-[#E7F5EA] text-[#0A0F0D]">
                    {votedCount} of {totalMembers} voted
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="h-3 w-full rounded-full bg-[#E7F5EA] overflow-hidden border border-[#0A0F0D]/10">
                    <div
                      className="h-full bg-[#C4FF00] transition-all duration-500 rounded-full"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] font-semibold text-[#3F4D44]">
                    <span>{progressPct}% participation</span>
                    <span>
                      {votesData?.allVoted
                        ? "All members voted"
                        : `${votesData?.notVoted?.length ?? 0} remaining`}
                    </span>
                  </div>
                </div>

                {/* Not Voted List */}
                <div className="pt-1">
                  {votesData?.notVoted?.length > 0 ? (
                    <div className="space-y-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#3F4D44] block">
                        Waiting on
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {votesData.notVoted.map((member) => (
                          <span
                            key={member.userId}
                            className="text-xs font-semibold px-3 py-1 rounded-full bg-[#F2FAF4] border border-[#0A0F0D]/10 text-[#0A0F0D]"
                          >
                            {member.name || `Traveler #${member.userId}`}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                      <CheckCircle2 className="h-4 w-4" />
                      Everyone in the group has cast a vote!
                    </div>
                  )}
                </div>
              </div>

              {/* Leading Destination Banner */}
              <div className="lg:col-span-6 rounded-3xl border border-[#0A0F0D]/10 bg-white p-6 flex flex-col justify-between gap-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-[#0A0F0D]" />
                    <h2 className="text-sm font-extrabold text-[#0A0F0D]">
                      Current Leader
                    </h2>
                  </div>

                  {votesData?.tiedOnVotes && (
                    <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-[#C4FF00] text-[#0A0F0D]">
                      Tie on votes!
                    </span>
                  )}
                </div>

                {votesData?.leading ? (
                  <div className="rounded-2xl bg-[#E7F5EA] border border-[#0A0F0D]/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-extrabold text-[#0A0F0D]">
                        {votesData.leading.destination.name}
                      </h3>
                      <p className="text-xs text-[#3F4D44] flex items-center gap-1 mt-0.5">
                        <MapPin className="h-3.5 w-3.5" />
                        {votesData.leading.destination.region}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-extrabold px-3 py-1.5 rounded-xl bg-[#0A0F0D] text-[#C4FF00]">
                        {votesData.leading.votes}{" "}
                        {votesData.leading.votes === 1 ? "vote" : "votes"}
                      </span>
                      {votesData.leading.groupScore != null && (
                        <span className="text-xs font-extrabold px-3 py-1.5 rounded-xl bg-white border border-[#0A0F0D]/10 text-[#0A0F0D]">
                          {formatScore(votesData.leading.groupScore)} match
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-[#F2FAF4] border border-dashed border-[#0A0F0D]/15 p-4 text-xs text-[#3F4D44]">
                    No votes cast yet. Pick a destination below to start the
                    tally!
                  </div>
                )}

                {votesData?.tiedOnVotes && (
                  <p className="text-xs font-semibold text-[#3F4D44]">
                    Multiple destinations are currently tied for first place.
                    {votesData.leading?.groupScore != null &&
                      " Higher group match score is shown first as the tie-breaker."}
                  </p>
                )}
              </div>
            </div>

            {/* Empty State */}
            {options.length === 0 ? (
              <div className="rounded-3xl border border-[#0A0F0D]/10 bg-white p-10 text-center space-y-3 shadow-sm">
                <Compass className="h-9 w-9 mx-auto text-[#3F4D44] opacity-50" />
                <h2 className="text-base font-extrabold text-[#0A0F0D]">
                  No eligible destinations to vote on
                </h2>
                <p className="text-xs text-[#3F4D44] max-w-md mx-auto">
                  No destinations satisfy every group member&apos;s budget,
                  duration, or difficulty limits right now.
                </p>
                <Button
                  asChild
                  className="rounded-xl bg-[#C4FF00] hover:bg-[#b5eb00] text-[#0A0F0D] font-bold text-xs"
                >
                  <Link to={`/dashboard/planner/${groupId}?tab=preferences`}>
                    Adjust Group Preferences
                  </Link>
                </Button>
              </div>
            ) : (
              /* Destination Voting Cards */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {options.map((option) => {
                  const dest = option.destination;
                  const isMyVote = votesData?.myVoteDestinationId === dest.id;
                  const isIneligible = option.eligible === false;
                  const isCardBusy = isMutating && activeDestId === dest.id;
                  const isWithdrawingThis =
                    isWithdrawing && activeDestId === "withdraw" && isMyVote;
                  const voteDisabled = finalized || isIneligible || isMutating;

                  return (
                    <article
                      key={dest.id}
                      className={`rounded-3xl bg-white p-5 flex flex-col justify-between gap-4 transition-all shadow-sm ${
                        isMyVote
                          ? "border-2 border-[#0A0F0D] ring-4 ring-[#C4FF00]/60"
                          : "border border-[#0A0F0D]/10 hover:shadow-md"
                      } ${isIneligible ? "opacity-80 bg-[#F9FCFA]" : ""}`}
                    >
                      <div className="space-y-3">
                        {/* Badges Row */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {isMyVote && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#C4FF00] text-[#0A0F0D]">
                                <Check className="h-3 w-3" />
                                Your Vote
                              </span>
                            )}
                            {isIneligible && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                                No longer fits everyone
                              </span>
                            )}
                          </div>

                          {option.groupScore != null && (
                            <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#E7F5EA] text-[#0A0F0D]">
                              {formatScore(option.groupScore)} match
                            </span>
                          )}
                        </div>

                        {/* Title & Region */}
                        <div>
                          <h3 className="text-lg font-extrabold text-[#0A0F0D] leading-snug">
                            {dest.name}
                          </h3>
                          <p className="text-xs font-medium text-[#3F4D44] flex items-center gap-1 mt-1">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            {dest.region}
                          </p>
                        </div>

                        {/* Vote Count & Voters */}
                        <div className="rounded-2xl bg-[#F2FAF4] border border-[#0A0F0D]/10 p-3.5 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-[#3F4D44]">
                              Votes
                            </span>
                            <span className="font-extrabold text-[#0A0F0D]">
                              {option.votes}{" "}
                              {option.votes === 1 ? "vote" : "votes"}
                            </span>
                          </div>

                          {option.voters.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {option.voters.map((voter) => (
                                <span
                                  key={voter.userId}
                                  className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white border border-[#0A0F0D]/10 text-[#0A0F0D]"
                                >
                                  {voter.name || `User #${voter.userId}`}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-[11px] text-[#3F4D44]">
                              No votes yet
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Card Actions */}
                      <div className="pt-1 flex flex-col gap-2">
                        {isMyVote ? (
                          <Button
                            type="button"
                            disabled={finalized || isMutating}
                            onClick={() => withdrawVote(groupId)}
                            variant="outline"
                            className="w-full h-10 rounded-xl border-[#0A0F0D] text-[#0A0F0D] hover:bg-[#E7F5EA] font-extrabold text-xs cursor-pointer disabled:opacity-50"
                          >
                            {isWithdrawingThis ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                                Withdrawing...
                              </>
                            ) : (
                              "Withdraw vote"
                            )}
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            disabled={voteDisabled}
                            onClick={() =>
                              castVote({ groupId, destinationId: dest.id })
                            }
                            className="w-full h-10 rounded-xl bg-[#C4FF00] hover:bg-[#b5eb00] text-[#0A0F0D] font-extrabold text-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isCardBusy ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                                Submitting...
                              </>
                            ) : (
                              <>
                                <Vote className="h-3.5 w-3.5 mr-1.5" />
                                {votesData?.myVoteDestinationId
                                  ? "Switch Vote"
                                  : "Vote"}
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
