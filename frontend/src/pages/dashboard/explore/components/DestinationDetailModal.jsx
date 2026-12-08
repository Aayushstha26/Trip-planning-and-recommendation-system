import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  X,
  MapPin,
  Clock,
  Wallet,
  Mountain,
  Calendar,
  Compass,
  Check,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { useDestinationDetails } from "@/hooks/useDestinations";
import { useMyGroups, useSelectDestination } from "@/hooks/useGroup";
import { useAppSelector } from "@/store/hooks";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const DIFFICULTY_STYLES = {
  EASY: {
    bg: "rgba(34,197,94,0.14)",
    color: "#22c55e",
    border: "rgba(34,197,94,0.35)",
  },
  MODERATE: {
    bg: "rgba(234,179,8,0.14)",
    color: "#eab308",
    border: "rgba(234,179,8,0.35)",
  },
  HARD: {
    bg: "rgba(239,68,68,0.14)",
    color: "#ef4444",
    border: "rgba(239,68,68,0.35)",
  },
};

const formatMonth = (m) =>
  m ? m.charAt(0) + m.slice(1).toLowerCase() : "";

export function DestinationDetailModal({ destination, onClose }) {
  const currentUser = useAppSelector((state) => state.auth.user);
  const [selectedGroupId, setSelectedGroupId] = useState("");

  const { data: freshDest, isFetching } = useDestinationDetails(
    destination?.id,
    { enabled: Boolean(destination?.id) },
  );

  const { data: groups = [] } = useMyGroups({
    enabled: Boolean(destination?.id),
  });

  const { mutate: selectDestination, isPending: isAssigning } =
    useSelectDestination({
      onSuccess: () => {
        toast.success("Destination assigned to your trip!");
      },
      onError: (err) => {
        toast.error(err?.message || "Failed to assign destination");
      },
    });

  if (!destination) return null;

  const dest = freshDest || destination;
  const diff = DIFFICULTY_STYLES[dest.difficulty] || DIFFICULTY_STYLES.EASY;
  const seasons = Array.isArray(dest.bestSeasons) ? dest.bestSeasons : [];
  const tags = Array.isArray(dest.tags) ? dest.tags : [];

  const ownedGroups = groups.filter((g) => g.ownerId === currentUser?.id);
  const effectiveGroupId = selectedGroupId || ownedGroups[0]?.id || "";
  const activeGroup = ownedGroups.find((g) => g.id === effectiveGroupId);
  const alreadyAssigned = activeGroup?.destinationId === dest.id;

  const handleAssign = () => {
    if (!effectiveGroupId) return;
    selectDestination({
      groupId: effectiveGroupId,
      destinationId: dest.id,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
        onClick={onClose}
      />

      <div
        className="relative w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200"
        style={{
          backgroundColor: "var(--theme-surface-solid)",
          borderColor: "var(--theme-border)",
          maxHeight: "90vh",
        }}
      >
        {/* Hero Cover */}
        <div
          className="relative h-56 sm:h-64 w-full shrink-0 overflow-hidden"
          style={{ backgroundColor: "var(--theme-elevated)" }}
        >
          {dest.imageUrl ? (
            <img
              src={dest.imageUrl}
              alt={dest.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2">
              <Mountain
                className="h-12 w-12 opacity-30"
                style={{ color: "var(--theme-text-muted)" }}
              />
              <span
                className="text-xs font-semibold opacity-60"
                style={{ color: "var(--theme-text-muted)" }}
              >
                No image available
              </span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/25 pointer-events-none" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="absolute top-4 right-4 p-2 rounded-full bg-black/55 text-white hover:bg-black/75 transition-colors cursor-pointer backdrop-blur-md"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute bottom-4 left-5 right-5 flex flex-col gap-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge
                className="text-[10px] font-extrabold uppercase px-2.5 py-0.5"
                style={{
                  backgroundColor: diff.bg,
                  color: diff.color,
                  border: `1px solid ${diff.border}`,
                }}
              >
                {dest.difficulty}
              </Badge>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-white/90">
                <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                {dest.region}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {dest.name}
            </h2>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-6">
          {isFetching && !freshDest && (
            <div
              className="flex items-center gap-2 text-xs"
              style={{ color: "var(--theme-text-muted)" }}
            >
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Loading latest details...
            </div>
          )}

          {/* Description */}
          {dest.description && (
            <p
              className="text-sm leading-relaxed"
              style={{ color: "var(--theme-text-muted)" }}
            >
              {dest.description}
            </p>
          )}

          {/* Key Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div
              className="p-3.5 rounded-2xl border"
              style={{
                backgroundColor: "var(--theme-elevated)",
                borderColor: "var(--theme-border-subtle)",
              }}
            >
              <div
                className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider"
                style={{ color: "var(--theme-text-muted)" }}
              >
                <Wallet className="h-3.5 w-3.5" />
                Est. Budget
              </div>
              <div
                className="text-sm font-black mt-1"
                style={{ color: "var(--theme-text-main)" }}
              >
                NPR {Number(dest.estimatedBudget).toLocaleString()}
              </div>
            </div>

            <div
              className="p-3.5 rounded-2xl border"
              style={{
                backgroundColor: "var(--theme-elevated)",
                borderColor: "var(--theme-border-subtle)",
              }}
            >
              <div
                className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider"
                style={{ color: "var(--theme-text-muted)" }}
              >
                <Clock className="h-3.5 w-3.5" />
                Duration
              </div>
              <div
                className="text-sm font-black mt-1"
                style={{ color: "var(--theme-text-main)" }}
              >
                {dest.durationDays} {dest.durationDays === 1 ? "Day" : "Days"}
              </div>
            </div>

            <div
              className="p-3.5 rounded-2xl border"
              style={{
                backgroundColor: "var(--theme-elevated)",
                borderColor: "var(--theme-border-subtle)",
              }}
            >
              <div
                className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider"
                style={{ color: "var(--theme-text-muted)" }}
              >
                <Mountain className="h-3.5 w-3.5" />
                Max Altitude
              </div>
              <div
                className="text-sm font-black mt-1"
                style={{ color: "var(--theme-text-main)" }}
              >
                {dest.maxAltitudeM != null
                  ? `${Number(dest.maxAltitudeM).toLocaleString()} m`
                  : "—"}
              </div>
            </div>

            <div
              className="p-3.5 rounded-2xl border"
              style={{
                backgroundColor: "var(--theme-elevated)",
                borderColor: "var(--theme-border-subtle)",
              }}
            >
              <div
                className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider"
                style={{ color: "var(--theme-text-muted)" }}
              >
                <Compass className="h-3.5 w-3.5" />
                Coordinates
              </div>
              <div
                className="text-xs font-bold mt-1.5"
                style={{ color: "var(--theme-text-main)" }}
              >
                {dest.latitude != null && dest.longitude != null
                  ? `${Number(dest.latitude).toFixed(2)}, ${Number(dest.longitude).toFixed(2)}`
                  : "—"}
              </div>
            </div>
          </div>

          {/* Best Seasons */}
          {seasons.length > 0 && (
            <div className="space-y-2">
              <div
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--theme-text-muted)" }}
              >
                <Calendar className="h-3.5 w-3.5" />
                Best Months to Visit
              </div>
              <div className="flex flex-wrap gap-1.5">
                {seasons.map((month) => (
                  <span
                    key={month}
                    className="px-3 py-1 rounded-xl text-xs font-bold border"
                    style={{
                      backgroundColor: "var(--theme-elevated)",
                      borderColor: "var(--theme-border-subtle)",
                      color: "var(--theme-text-main)",
                    }}
                  >
                    {formatMonth(month)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <div className="space-y-2">
              <div
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--theme-text-muted)" }}
              >
                Highlights & Tags
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1 rounded-full text-xs font-semibold border"
                    style={{
                      backgroundColor: "var(--theme-elevated)",
                      borderColor: "var(--theme-border-subtle)",
                      color: "var(--theme-text-main)",
                    }}
                  >
                    #{t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Assign to an Owned Trip Group */}
          <div
            className="p-4 sm:p-5 rounded-2xl border space-y-3"
            style={{
              backgroundColor: "var(--theme-elevated)",
              borderColor: "var(--theme-border-subtle)",
            }}
          >
            <div>
              <h3
                className="text-sm font-extrabold"
                style={{ color: "var(--theme-text-main)" }}
              >
                Use This Destination in a Trip
              </h3>
              <p
                className="text-xs mt-0.5"
                style={{ color: "var(--theme-text-muted)" }}
              >
                {ownedGroups.length > 0
                  ? "Select one of your trips to assign this destination directly."
                  : "Create a trip group in the Planner to collaborate with friends and pick a destination."}
              </p>
            </div>

            {ownedGroups.length > 0 ? (
              <div className="flex flex-col sm:flex-row gap-2.5">
                <select
                  value={effectiveGroupId}
                  onChange={(e) => setSelectedGroupId(e.target.value)}
                  className="flex-1 h-10 px-3 rounded-xl border text-xs font-bold outline-none cursor-pointer"
                  style={{
                    backgroundColor: "var(--theme-surface-solid)",
                    borderColor: "var(--theme-border)",
                    color: "var(--theme-text-main)",
                  }}
                >
                  {ownedGroups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                      {g.destination?.name ? ` (${g.destination.name})` : ""}
                    </option>
                  ))}
                </select>

                <Button
                  type="button"
                  disabled={isAssigning || alreadyAssigned || !effectiveGroupId}
                  onClick={handleAssign}
                  className="h-10 rounded-xl font-bold text-xs cursor-pointer shrink-0"
                  style={
                    alreadyAssigned
                      ? {
                          backgroundColor: "var(--theme-surface-solid)",
                          color: "var(--theme-text-main)",
                          border: "1px solid var(--theme-border-highlight)",
                        }
                      : {
                          backgroundColor: "var(--theme-btn-bg, #c8ff00)",
                          color: "var(--theme-btn-text, #06110d)",
                        }
                  }
                >
                  {isAssigning ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                      Assigning...
                    </>
                  ) : alreadyAssigned ? (
                    <>
                      <Check className="h-3.5 w-3.5 mr-1.5 text-emerald-500" />
                      Assigned
                    </>
                  ) : (
                    "Assign to Trip"
                  )}
                </Button>

                {effectiveGroupId && (
                  <Button
                    asChild
                    variant="outline"
                    className="h-10 rounded-xl font-bold text-xs cursor-pointer shrink-0"
                  >
                    <Link to={`/dashboard/planner/${effectiveGroupId}`}>
                      Open Trip
                      <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </Link>
                  </Button>
                )}
              </div>
            ) : (
              <Button
                asChild
                className="rounded-xl font-bold text-xs cursor-pointer"
                style={{
                  backgroundColor: "var(--theme-btn-bg, #c8ff00)",
                  color: "var(--theme-btn-text, #06110d)",
                }}
              >
                <Link to="/dashboard/planner">
                  Go to Trip Planner
                  <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DestinationDetailModal;
