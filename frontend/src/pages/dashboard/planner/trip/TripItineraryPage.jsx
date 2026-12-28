import { ItineraryPanel } from "./components";
import { useTripContext } from "./useTripContext";

export default function TripItineraryPage() {
  const {
    group,
    isOwner,
    allReady,
    itinerary,
    isItineraryLoading,
    itineraryError,
    refetchItinerary,
  } = useTripContext();

  return (
    <ItineraryPanel
      group={group}
      isOwner={isOwner}
      allReady={allReady}
      itinerary={itinerary}
      isLoading={isItineraryLoading}
      error={itineraryError}
      refetch={refetchItinerary}
    />
  );
}

