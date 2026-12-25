import { useNavigate } from "react-router-dom";
import { RecommendationsPanel } from "./components";
import { useTripContext } from "./useTripContext";

export default function TripDestinationPage() {
  const navigate = useNavigate();
  const {
    groupId,
    group,
    isOwner,
    votesData,
    isVotesLoading,
    isVotesFetching,
    votesError,
    refetchVotes,
  } = useTripContext();

  return (
    <RecommendationsPanel
      group={group}
      isOwner={isOwner}
      votesData={votesData}
      isVotesLoading={isVotesLoading}
      isVotesFetching={isVotesFetching}
      votesError={votesError}
      refetchVotes={refetchVotes}
      onOpenPreferences={() =>
        navigate(`/dashboard/planner/${groupId}/preferences`)
      }
    />
  );
}
