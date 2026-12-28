import {
  Link,
  Navigate,
  NavLink,
  Outlet,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Check,
  Compass,
  Loader2,
  Lock,
  Users,
} from "lucide-react";
import { useGroupDetails } from "@/hooks/useGroup";
import { useGroupVotes } from "@/hooks/useVotes";
import { useGroupItinerary } from "@/hooks/useItinerary";
import { useAppSelector } from "@/store/hooks";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { useTripContext } from "./useTripContext";

const PAGE_TITLES = {
  members: "Members",
  preferences: "Preferences",
  destination: "Destination",
  itinerary: "Itinerary",
};

export function TripIndexRedirect() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { group, members, allReady, isFinalized } = useTripContext();

  const legacyTab = searchParams.get("tab");
  if (legacyTab === "preferences") {
    return <Navigate to={`/dashboard/planner/${id}/preferences`} replace />;
  }
  if (legacyTab === "recommendations") {
    return <Navigate to={`/dashboard/planner/${id}/destination`} replace />;
  }

  if (isFinalized || group?.destinationId) {
    return <Navigate to={`/dashboard/planner/${id}/destination`} replace />;
  }
  if (members.length < 2) {
    return <Navigate to={`/dashboard/planner/${id}/members`} replace />;
  }
  if (!allReady) {
    return <Navigate to={`/dashboard/planner/${id}/preferences`} replace />;
  }
  return <Navigate to={`/dashboard/planner/${id}/destination`} replace />;
}

export default function TripLayout() {
  const { id: groupId } = useParams();
  const location = useLocation();
  const currentUser = useAppSelector((state) => state.auth.user);
  const { isMobile, state: sidebarState } = useSidebar();

  const { data: group, isLoading, isError, error } = useGroupDetails(groupId);
  const {
    data: votesData,
    isLoading: isVotesLoading,
    isFetching: isVotesFetching,
    error: votesError,
    refetch: refetchVotes,
  } = useGroupVotes(groupId, { enabled: Boolean(group) });
  const {
    data: itinerary,
    isLoading: isItineraryLoading,
    error: itineraryError,
    refetch: refetchItinerary,
  } = useGroupItinerary(groupId, { enabled: Boolean(group?.destinationId) });

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2
          className="h-8 w-8 animate-spin"
          style={{ color: "var(--theme-border-highlight)" }}
        />
        <p
          className="mt-3 text-sm font-semibold"
          style={{ color: "var(--theme-text-muted)" }}
        >
          Loading trip details...
        </p>
      </div>
    );
  }

  if (isError || !group) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div
          className="h-16 w-16 mx-auto rounded-3xl flex items-center justify-center mb-4"
          style={{
            backgroundColor: "var(--theme-elevated)",
            color: "var(--theme-text-main)",
          }}
        >
          <Compass className="h-8 w-8" />
        </div>
        <h2
          className="text-2xl font-bold"
          style={{ color: "var(--theme-text-main)" }}
        >
          Unable to Load Trip
        </h2>
        <p
          className="mt-2 text-sm"
          style={{ color: "var(--theme-text-muted)" }}
        >
          {error?.message ||
            "You might not have access to this trip, or it may have been deleted."}
        </p>
        <div className="mt-6">
          <Button asChild variant="outline" className="rounded-xl font-bold">
            <Link to="/dashboard/planner">
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              Back to Trip Planner
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const members = group.members || [];
  const submittedCount = members.filter((m) => Boolean(m.preference)).length;
  const allReady = members.length > 0 && submittedCount === members.length;
  const isOwner = Boolean(currentUser?.id && group.ownerId === currentUser.id);
  const myMembership = members.find((m) => m.userId === currentUser?.id);
  const myPreference = myMembership?.preference || null;
  const isFinalized = Boolean(group.destination || votesData?.finalized);

  const segment = location.pathname.split("/").filter(Boolean).pop();
  const pageTitle = PAGE_TITLES[segment] || "Trip";

  const dateText = group.startDate
    ? `${new Date(group.startDate).toLocaleDateString()}${
        group.endDate ? ` – ${new Date(group.endDate).toLocaleDateString()}` : ""
      }`
    : "Dates flexible";

  const showInlineSwitcher = isMobile || sidebarState === "collapsed";

  const switcherItems = [
    {
      to: `/dashboard/planner/${groupId}/members`,
      label: "Members",
      status: `${members.length}`,
    },
    {
      to: `/dashboard/planner/${groupId}/preferences`,
      label: "Preferences",
      status: allReady ? "tick" : `${submittedCount}/${members.length}`,
    },
    {
      to: `/dashboard/planner/${groupId}/destination`,
      label: "Destination",
      status: isFinalized ? "lock" : allReady ? "Voting" : null,
    },
    {
      to: `/dashboard/planner/${groupId}/itinerary`,
      label: "Itinerary",
      status: itinerary ? "tick" : isFinalized ? "AI" : null,
    },
  ];

  const outletContext = {
    groupId,
    group,
    currentUser,
    isOwner,
    members,
    submittedCount,
    allReady,
    myMembership,
    myPreference,
    isFinalized,
    votesData,
    isVotesLoading,
    isVotesFetching,
    votesError,
    refetchVotes,
    itinerary,
    isItineraryLoading,
    itineraryError,
    refetchItinerary,
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-5 py-4 space-y-4 transition-colors">
      {/* ── Slim Header on Every Page ── */}
      <header
        className="rounded-2xl border px-3.5 py-2.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
        style={{
          backgroundColor: "var(--theme-surface-solid)",
          borderColor: "var(--theme-border)",
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/dashboard/planner"
            className="h-8 w-8 rounded-xl border flex items-center justify-center shrink-0 transition-opacity hover:opacity-80"
            style={{
              backgroundColor: "var(--theme-elevated)",
              borderColor: "var(--theme-border-subtle)",
              color: "var(--theme-text-main)",
            }}
            title="Back to Planner"
            aria-label="Back to Planner"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1
                className="text-base sm:text-lg font-black tracking-tight"
                style={{ color: "var(--theme-text-main)" }}
              >
                {pageTitle}
              </h1>
              <span
                className="text-xs font-bold truncate"
                style={{ color: "var(--theme-text-muted)" }}
              >
                · {group.name}
              </span>
            </div>

            <div
              className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-medium mt-0.5"
              style={{ color: "var(--theme-text-muted)" }}
            >
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {dateText}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3 w-3" />
                {members.length}{" "}
                {members.length === 1 ? "traveler" : "travelers"}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* ── Mobile / Collapsed Sidebar Switcher ── */}
      {showInlineSwitcher && (
        <nav
          aria-label="Trip sections"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2"
        >
          {switcherItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className="rounded-xl border px-3 py-2 flex items-center justify-between gap-1.5 text-xs font-bold transition-all"
              style={({ isActive }) => ({
                backgroundColor: isActive
                  ? "var(--theme-surface-solid)"
                  : "var(--theme-elevated)",
                borderColor: isActive
                  ? "var(--theme-border-highlight)"
                  : "var(--theme-border-subtle)",
                color: isActive
                  ? "var(--theme-text-main)"
                  : "var(--theme-text-muted)",
              })}
            >
              <span className="truncate">{item.label}</span>
              {item.status === "tick" ? (
                <span className="inline-flex items-center justify-center h-4 w-4 rounded-full bg-emerald-500/15 text-emerald-500 shrink-0">
                  <Check className="h-3 w-3" />
                </span>
              ) : item.status === "lock" ? (
                <span
                  className="inline-flex items-center justify-center h-4 w-4 rounded-full shrink-0"
                  style={{
                    backgroundColor: "var(--theme-btn-bg, #c8ff00)",
                    color: "var(--theme-btn-text, #06110d)",
                  }}
                >
                  <Lock className="h-2.5 w-2.5" />
                </span>
              ) : item.status === "Voting" ? (
                <span
                  className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md shrink-0"
                  style={{
                    backgroundColor: "var(--theme-btn-bg, #c8ff00)",
                    color: "var(--theme-btn-text, #06110d)",
                  }}
                >
                  Voting
                </span>
              ) : item.status ? (
                <span
                  className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md shrink-0"
                  style={{
                    backgroundColor: "var(--theme-surface)",
                    color: "var(--theme-text-main)",
                  }}
                >
                  {item.status}
                </span>
              ) : null}
            </NavLink>
          ))}
        </nav>
      )}

      {/* ── Active Sub-Page ── */}
      <Outlet context={outletContext} />
    </div>
  );
}
