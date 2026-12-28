import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  AlertTriangle,
  Calendar,
  Check,
  Compass,
  Info,
  Lightbulb,
  Loader2,
  MapPin,
  Pencil,
  RefreshCw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Wallet,
} from "lucide-react";
import {
  useDeleteItinerary,
  useGenerateItinerary,
  useUpdateItineraryItem,
} from "@/hooks/useItinerary";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import DeleteConfirmationModal from "@/components/common/DeleteConfirmationModal";

const PACE_OPTIONS = [
  { value: "RELAXED", label: "Relaxed", desc: "Fewer stops, extra rest" },
  { value: "BALANCED", label: "Balanced", desc: "Steady daily pace" },
  { value: "PACKED", label: "Packed", desc: "Maximize sights & trails" },
];

const CATEGORY_STYLES = {
  TRAVEL: { bg: "rgba(59,130,246,0.12)", color: "#3b82f6" },
  TREK: { bg: "rgba(34,197,94,0.12)", color: "#22c55e" },
  SIGHTSEEING: { bg: "rgba(168,85,247,0.12)", color: "#a855f7" },
  FOOD: { bg: "rgba(249,115,22,0.12)", color: "#f97316" },
  REST: { bg: "rgba(14,165,233,0.12)", color: "#0ea5e9" },
  STAY: { bg: "rgba(234,179,8,0.14)", color: "#eab308" },
  OTHER: { bg: "rgba(148,163,184,0.14)", color: "#94a3b8" },
};

const CATEGORIES = Object.keys(CATEGORY_STYLES);

const formatDuration = (min) => {
  if (min == null) return null;
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
};

function GenerateForm({
  defaultDays,
  isGenerating,
  error,
  onGenerate,
  onRetry,
  submitLabel = "Generate itinerary",
  onCancel,
}) {
  const [pace, setPace] = useState("BALANCED");
  const [days, setDays] = useState(defaultDays ? String(defaultDays) : "");
  const [notes, setNotes] = useState("");
  const [includeRoutePlan, setIncludeRoutePlan] = useState(true);

  const buildPayload = () => {
    const payload = { pace, includeRoutePlan };
    const parsedDays = Number(days);
    if (
      days.trim() &&
      Number.isInteger(parsedDays) &&
      parsedDays >= 1 &&
      parsedDays <= 30
    ) {
      payload.days = parsedDays;
    }
    if (notes.trim()) payload.notes = notes.trim();
    return payload;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onGenerate(buildPayload());
  };

  const isRetryableError =
    error && (!error.status || error.status === 502 || error.status === 504);

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      {error && (
        <div className="rounded-xl border border-red-400/40 bg-red-500/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-red-500 font-semibold">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error.message}</span>
          </div>
          {isRetryableError && onRetry && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isGenerating}
              onClick={() => onRetry(buildPayload())}
              className="h-7 rounded-lg text-[11px] font-bold cursor-pointer"
            >
              Try again
            </Button>
          )}
        </div>
      )}

      <div>
        <label
          className="block text-[11px] font-bold uppercase tracking-wider mb-1.5"
          style={{ color: "var(--theme-text-muted)" }}
        >
          Trip Pace
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {PACE_OPTIONS.map((opt) => {
            const active = pace === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                disabled={isGenerating}
                onClick={() => setPace(opt.value)}
                className="p-2.5 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-60"
                style={{
                  backgroundColor: active
                    ? "var(--theme-elevated)"
                    : "transparent",
                  borderColor: active
                    ? "var(--theme-border-highlight)"
                    : "var(--theme-border-subtle)",
                }}
              >
                <div
                  className="text-xs font-extrabold flex items-center justify-between"
                  style={{ color: "var(--theme-text-main)" }}
                >
                  <span>{opt.label}</span>
                  {active && <Check className="h-3.5 w-3.5" />}
                </div>
                <p
                  className="text-[10px] mt-0.5"
                  style={{ color: "var(--theme-text-muted)" }}
                >
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label
            className="block text-[11px] font-bold uppercase tracking-wider mb-1"
            style={{ color: "var(--theme-text-muted)" }}
          >
            Days (1–30, optional)
          </label>
          <input
            type="number"
            min="1"
            max="30"
            disabled={isGenerating}
            value={days}
            onChange={(e) => setDays(e.target.value)}
            placeholder={defaultDays ? `Auto (${defaultDays}d)` : "Auto"}
            className="w-full border rounded-xl px-3 py-2 text-xs font-bold focus:outline-none disabled:opacity-60"
            style={{
              backgroundColor: "var(--theme-elevated)",
              borderColor: "var(--theme-border-subtle)",
              color: "var(--theme-text-main)",
            }}
          />
        </div>

        <div className="sm:col-span-2">
          <label
            className="block text-[11px] font-bold uppercase tracking-wider mb-1"
            style={{ color: "var(--theme-text-muted)" }}
          >
            Notes (optional)
          </label>
          <input
            type="text"
            maxLength={500}
            disabled={isGenerating}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Vegetarian meals, sunrise viewpoint, slow acclimatization..."
            className="w-full border rounded-xl px-3 py-2 text-xs font-medium focus:outline-none disabled:opacity-60"
            style={{
              backgroundColor: "var(--theme-elevated)",
              borderColor: "var(--theme-border-subtle)",
              color: "var(--theme-text-main)",
            }}
          />
        </div>
      </div>

      <label
        className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer select-none"
        style={{ color: "var(--theme-text-main)" }}
      >
        <input
          type="checkbox"
          disabled={isGenerating}
          checked={includeRoutePlan}
          onChange={(e) => setIncludeRoutePlan(e.target.checked)}
          className="h-4 w-4 rounded accent-lime-400 cursor-pointer"
        />
        <span>Use route plan (include saved road/transit legs if available)</span>
      </label>

      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        <Button
          type="submit"
          disabled={isGenerating}
          className="h-9 px-4 rounded-xl font-bold text-xs cursor-pointer disabled:opacity-60"
          style={{
            backgroundColor: "var(--theme-btn-bg, #c8ff00)",
            color: "var(--theme-btn-text, #06110d)",
          }}
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
              Generating itinerary with AI...
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              {submitLabel}
            </>
          )}
        </Button>

        {onCancel && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isGenerating}
            onClick={onCancel}
            className="h-9 rounded-xl font-bold text-xs cursor-pointer"
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

function ItineraryItemRow({ item, isOwner, isSaving, onSave }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.title || "");
  const [startTime, setStartTime] = useState(item.startTime || "");
  const [category, setCategory] = useState(item.category || "OTHER");
  const [durationMin, setDurationMin] = useState(
    item.durationMin != null ? String(item.durationMin) : "",
  );
  const [estimatedCost, setEstimatedCost] = useState(
    String(item.estimatedCost ?? 0),
  );
  const [description, setDescription] = useState(item.description || "");

  const catStyle = CATEGORY_STYLES[item.category] || CATEGORY_STYLES.OTHER;

  const openEditor = () => {
    setTitle(item.title || "");
    setStartTime(item.startTime || "");
    setCategory(item.category || "OTHER");
    setDurationMin(item.durationMin != null ? String(item.durationMin) : "");
    setEstimatedCost(String(item.estimatedCost ?? 0));
    setDescription(item.description || "");
    setEditing(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Activity title is required");
      return;
    }
    if (
      startTime.trim() &&
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime.trim())
    ) {
      toast.error("Time must be in HH:MM 24-hour format (e.g. 08:30)");
      return;
    }

    onSave(
      item.id,
      {
        title: title.trim(),
        startTime: startTime.trim() || null,
        category,
        durationMin: durationMin.trim() === "" ? null : Number(durationMin),
        estimatedCost:
          estimatedCost.trim() === "" ? 0 : Number(estimatedCost),
        description: description.trim() || null,
      },
      () => setEditing(false),
    );
  };

  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        className="py-3 space-y-2.5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          <input
            type="text"
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Activity title"
            className="sm:col-span-2 border rounded-lg px-2.5 py-1.5 text-xs font-bold focus:outline-none"
            style={{
              backgroundColor: "var(--theme-elevated)",
              borderColor: "var(--theme-border-subtle)",
              color: "var(--theme-text-main)",
            }}
          />
          <input
            type="text"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            placeholder="HH:MM (e.g. 08:30)"
            className="border rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none"
            style={{
              backgroundColor: "var(--theme-elevated)",
              borderColor: "var(--theme-border-subtle)",
              color: "var(--theme-text-main)",
            }}
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border rounded-lg px-2 py-1.5 text-xs font-bold focus:outline-none cursor-pointer"
            style={{
              backgroundColor: "var(--theme-elevated)",
              borderColor: "var(--theme-border-subtle)",
              color: "var(--theme-text-main)",
            }}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <input
            type="number"
            min="0"
            max="1440"
            value={durationMin}
            onChange={(e) => setDurationMin(e.target.value)}
            placeholder="Duration (min)"
            className="border rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none"
            style={{
              backgroundColor: "var(--theme-elevated)",
              borderColor: "var(--theme-border-subtle)",
              color: "var(--theme-text-main)",
            }}
          />
          <input
            type="number"
            min="0"
            max="1000000"
            value={estimatedCost}
            onChange={(e) => setEstimatedCost(e.target.value)}
            placeholder="Cost (NPR)"
            className="border rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none"
            style={{
              backgroundColor: "var(--theme-elevated)",
              borderColor: "var(--theme-border-subtle)",
              color: "var(--theme-text-main)",
            }}
          />
          <input
            type="text"
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            className="col-span-2 border rounded-lg px-2.5 py-1.5 text-xs font-medium focus:outline-none"
            style={{
              backgroundColor: "var(--theme-elevated)",
              borderColor: "var(--theme-border-subtle)",
              color: "var(--theme-text-main)",
            }}
          />
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSaving}
            onClick={() => setEditing(false)}
            className="h-7 rounded-lg text-[11px] font-bold cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={isSaving}
            className="h-7 rounded-lg text-[11px] font-bold cursor-pointer"
            style={{
              backgroundColor: "var(--theme-btn-bg, #c8ff00)",
              color: "var(--theme-btn-text, #06110d)",
            }}
          >
            {isSaving ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              "Save"
            )}
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="py-3 flex items-start justify-between gap-3">
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <div className="w-12 shrink-0 pt-0.5">
          <span
            className="text-xs font-mono font-bold block"
            style={{ color: "var(--theme-text-main)" }}
          >
            {item.startTime || "—"}
          </span>
          {item.durationMin != null && (
            <span
              className="text-[10px] font-semibold"
              style={{ color: "var(--theme-text-muted)" }}
            >
              {formatDuration(item.durationMin)}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md"
              style={{ backgroundColor: catStyle.bg, color: catStyle.color }}
            >
              {item.category}
            </span>
            <h4
              className="text-xs sm:text-sm font-bold"
              style={{ color: "var(--theme-text-main)" }}
            >
              {item.title}
            </h4>
          </div>

          {item.description && (
            <p
              className="text-xs leading-relaxed"
              style={{ color: "var(--theme-text-muted)" }}
            >
              {item.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {item.estimatedCost > 0 && (
          <span
            className="text-[11px] font-bold px-2 py-0.5 rounded-lg"
            style={{
              backgroundColor: "var(--theme-elevated)",
              color: "var(--theme-text-main)",
            }}
          >
            NPR {Number(item.estimatedCost).toLocaleString()}
          </span>
        )}
        {isOwner && (
          <button
            type="button"
            onClick={openEditor}
            className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
            style={{ color: "var(--theme-text-muted)" }}
            title="Edit activity"
            aria-label={`Edit ${item.title}`}
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

export function ItineraryPanel({
  group,
  isOwner,
  allReady,
  itinerary,
  isLoading,
  error,
  refetch,
}) {
  const [selectedDayNum, setSelectedDayNum] = useState(1);
  const [showRegenerate, setShowRegenerate] = useState(false);
  const [pendingRegenPayload, setPendingRegenPayload] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [genError, setGenError] = useState(null);
  const [savingItemId, setSavingItemId] = useState(null);

  const { mutate: generateItinerary, isPending: isGenerating } =
    useGenerateItinerary({
      onMutate: () => setGenError(null),
      onSuccess: () => {
        toast.success("Itinerary generated!");
        setShowRegenerate(false);
        setPendingRegenPayload(null);
        setSelectedDayNum(1);
      },
      onError: (err) => {
        const msg = err?.message || "Failed to generate itinerary";
        setGenError({ status: err?.status ?? null, message: msg, data: err?.data });
        toast.error(msg);
      },
    });

  const { mutate: updateItem, isPending: isUpdatingItem } =
    useUpdateItineraryItem({
      onSuccess: () => toast.success("Activity updated"),
      onError: (err) => toast.error(err?.message || "Failed to update activity"),
      onSettled: () => setSavingItemId(null),
    });

  const { mutate: deleteItinerary, isPending: isDeleting } =
    useDeleteItinerary({
      onSuccess: () => {
        toast.success("Itinerary deleted");
        setIsDeleteOpen(false);
      },
      onError: (err) =>
        toast.error(err?.message || "Failed to delete itinerary"),
    });

  // 1. No destination selected yet (or 409 no destination)
  const isNoDest409 =
    error?.status === 409 &&
    (error?.message || "").toLowerCase().includes("destination");

  if (!group?.destinationId || !group?.destination || isNoDest409) {
    return (
      <div
        className="rounded-2xl border p-6 text-center space-y-3"
        style={{
          backgroundColor: "var(--theme-surface-solid)",
          borderColor: "var(--theme-border)",
        }}
      >
        <Compass
          className="h-9 w-9 mx-auto opacity-40"
          style={{ color: "var(--theme-text-muted)" }}
        />
        <div className="space-y-1 max-w-md mx-auto">
          <h2
            className="text-base font-extrabold"
            style={{ color: "var(--theme-text-main)" }}
          >
            Select a destination first
          </h2>
          <p className="text-xs" style={{ color: "var(--theme-text-muted)" }}>
            {error?.message ||
              "Once the group chooses and finalizes a destination, you can plan a day-by-day itinerary."}
          </p>
        </div>
        <Button
          asChild
          size="sm"
          className="rounded-xl font-bold text-xs cursor-pointer"
          style={{
            backgroundColor: "var(--theme-btn-bg, #c8ff00)",
            color: "var(--theme-btn-text, #06110d)",
          }}
        >
          <Link to={`/dashboard/planner/${group.id}/destination`}>
            Back to Destination &amp; Voting
          </Link>
        </Button>
      </div>
    );
  }

  // 2. Loading state
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-10 w-64 rounded-xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  // 3. Error states (403, 409 missing preferences, 502 / network error)
  const isNotFound404 = error?.status === 404;
  if (error && !isNotFound404) {
    if (error.status === 403) {
      return (
        <div
          className="rounded-2xl border p-6 text-center space-y-2"
          style={{
            backgroundColor: "var(--theme-surface-solid)",
            borderColor: "var(--theme-border)",
          }}
        >
          <ShieldAlert className="h-8 w-8 text-red-400 mx-auto" />
          <h2
            className="text-sm font-extrabold"
            style={{ color: "var(--theme-text-main)" }}
          >
            Access denied
          </h2>
          <p className="text-xs" style={{ color: "var(--theme-text-muted)" }}>
            {error.message || "You do not have permission to access this itinerary."}
          </p>
        </div>
      );
    }

    if (error.status === 409) {
      const pendingFromApi = Array.isArray(error.data?.errors)
        ? error.data.errors
        : [];
      const pendingFallback = (group?.members || [])
        .filter((m) => !m.preference)
        .map((m) => ({ userId: m.userId, name: m.user?.name || m.user?.email }));
      const pendingList =
        pendingFromApi.length > 0 ? pendingFromApi : pendingFallback;

      return (
        <div
          className="rounded-2xl border p-6 space-y-3"
          style={{
            backgroundColor: "var(--theme-surface-solid)",
            borderColor: "var(--theme-border)",
          }}
        >
          <h2
            className="text-sm font-extrabold"
            style={{ color: "var(--theme-text-main)" }}
          >
            Missing member preferences
          </h2>
          <p className="text-xs" style={{ color: "var(--theme-text-muted)" }}>
            {error.message || "All members must submit preferences first."}
          </p>
          {pendingList.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {pendingList.map((m, idx) => (
                <span
                  key={m.userId ?? idx}
                  className="text-xs font-semibold px-2.5 py-1 rounded-full border text-amber-600 dark:text-amber-400"
                  style={{
                    backgroundColor: "var(--theme-elevated)",
                    borderColor: "var(--theme-border-subtle)",
                  }}
                >
                  {m.name || `Member #${m.userId}`}
                </span>
              ))}
            </div>
          )}
          <Button
            asChild
            size="sm"
            className="rounded-xl font-bold text-xs"
            style={{
              backgroundColor: "var(--theme-btn-bg, #c8ff00)",
              color: "var(--theme-btn-text, #06110d)",
            }}
          >
            <Link to={`/dashboard/planner/${group.id}/preferences`}>
              Go to Preferences
            </Link>
          </Button>
        </div>
      );
    }

    return (
      <div
        className="rounded-2xl border p-6 text-center space-y-3"
        style={{
          backgroundColor: "var(--theme-surface-solid)",
          borderColor: "var(--theme-border)",
        }}
      >
        <AlertTriangle className="h-7 w-7 text-red-400 mx-auto" />
        <p className="text-xs font-semibold text-red-500">
          {error.message || "Unable to load itinerary. Please try again."}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          className="rounded-xl text-xs font-bold cursor-pointer"
        >
          Try again
        </Button>
      </div>
    );
  }

  // 4. Not generated yet (404)
  if (!itinerary) {
    const pendingMembers = (group.members || []).filter((m) => !m.preference);
    const pendingFromGen = Array.isArray(genError?.data?.errors)
      ? genError.data.errors
      : [];
    const showMissingPrefs = !allReady || genError?.status === 409;

    return (
      <div
        className="rounded-2xl border p-4 sm:p-5 space-y-4 shadow-sm"
        style={{
          backgroundColor: "var(--theme-surface-solid)",
          borderColor: "var(--theme-border)",
        }}
      >
        <div className="flex items-start gap-3">
          <div
            className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: "var(--theme-elevated)",
              color: "var(--theme-text-main)",
            }}
          >
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2
              className="text-sm sm:text-base font-extrabold"
              style={{ color: "var(--theme-text-main)" }}
            >
              Itinerary for {group.destination.name}
            </h2>
            <p
              className="text-xs mt-0.5"
              style={{ color: "var(--theme-text-muted)" }}
            >
              {isOwner
                ? "Generate a personalized day-by-day plan based on your group's budget, preferences, and dates."
                : `Waiting for ${group.owner?.name || "the trip owner"} to generate the itinerary.`}
            </p>
          </div>
        </div>

        {showMissingPrefs && isOwner && (
          <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                All members must submit preferences before generating:
              </span>
              <Button
                asChild
                size="sm"
                variant="outline"
                className="h-7 rounded-lg text-[11px] font-bold shrink-0"
              >
                <Link to={`/dashboard/planner/${group.id}/preferences`}>
                  <SlidersHorizontal className="h-3 w-3 mr-1" />
                  Preferences
                </Link>
              </Button>
            </div>
            {(pendingFromGen.length > 0 || pendingMembers.length > 0) && (
              <div className="flex flex-wrap gap-1.5">
                {(pendingFromGen.length > 0
                  ? pendingFromGen
                  : pendingMembers.map((m) => ({
                      userId: m.userId,
                      name: m.user?.name || m.user?.email,
                    }))
                ).map((m, idx) => (
                  <span
                    key={m.userId ?? idx}
                    className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300"
                  >
                    {m.name || `Member #${m.userId}`}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {isOwner ? (
          <GenerateForm
            defaultDays={group.destination.durationDays}
            isGenerating={isGenerating}
            error={genError}
            onGenerate={(data) => generateItinerary({ groupId: group.id, data })}
            onRetry={(data) => generateItinerary({ groupId: group.id, data })}
          />
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="rounded-xl text-xs font-bold cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
            Check Again
          </Button>
        )}
      </div>
    );
  }

  // 5. Generated Itinerary View
  const days = itinerary.days || [];
  const activeDay =
    days.find((d) => d.dayNumber === selectedDayNum) || days[0] || null;
  const tips = itinerary.tips || [];

  const handleSaveItem = (itemId, data, onDone) => {
    setSavingItemId(itemId);
    updateItem(
      { groupId: group.id, itemId, data },
      { onSuccess: () => onDone && onDone() },
    );
  };

  return (
    <div className="space-y-4">
      {/* Stale warning if destination changed after generation */}
      {itinerary.isStale && (
        <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
            Destination changed: this itinerary was generated for{" "}
            <strong>
              {itinerary.destination?.name || "a previous destination"}
            </strong>
            .
          </span>
          {isOwner && (
            <button
              type="button"
              onClick={() => setShowRegenerate(true)}
              className="text-xs font-extrabold underline cursor-pointer text-amber-600 dark:text-amber-400"
            >
              Regenerate for {group.destination.name}
            </button>
          )}
        </div>
      )}

      {/* Summary & Owner Controls */}
      <div
        className="rounded-2xl border p-4 space-y-3 shadow-sm"
        style={{
          backgroundColor: "var(--theme-surface-solid)",
          borderColor: "var(--theme-border)",
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                className="text-base font-extrabold"
                style={{ color: "var(--theme-text-main)" }}
              >
                {itinerary.totalDays}-Day Itinerary ·{" "}
                {itinerary.destination?.name || group.destination.name}
              </h2>
              {itinerary.withinBudget !== undefined && (
                <span
                  className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                    itinerary.withinBudget
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                  }`}
                >
                  {itinerary.withinBudget ? "Within budget" : "Above budget"}
                </span>
              )}
            </div>

            <div
              className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold mt-1"
              style={{ color: "var(--theme-text-muted)" }}
            >
              {itinerary.estimatedCostPerPerson != null && (
                <span
                  className="inline-flex items-center gap-1"
                  style={{ color: "var(--theme-text-main)" }}
                >
                  <Wallet className="h-3.5 w-3.5 opacity-60" />
                  NPR{" "}
                  {Number(itinerary.estimatedCostPerPerson).toLocaleString()} /
                  person
                </span>
              )}
              {itinerary.destination?.region && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {itinerary.destination.region}
                </span>
              )}
            </div>
          </div>

          {isOwner && (
            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isGenerating || isDeleting}
                onClick={() => setShowRegenerate((v) => !v)}
                className="h-8 rounded-xl text-xs font-bold cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                Regenerate
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isGenerating || isDeleting}
                onClick={() => setIsDeleteOpen(true)}
                className="h-8 rounded-xl text-xs font-bold text-red-500 hover:bg-red-500/10 cursor-pointer"
                title="Delete itinerary"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </div>

        {/* AI estimate disclaimer */}
        <p
          className="text-[11px] flex items-center gap-1.5"
          style={{ color: "var(--theme-text-muted)" }}
        >
          <Info className="h-3.5 w-3.5 shrink-0" />
          AI-generated times and prices are estimates and may vary on the trail.
        </p>

        {showRegenerate && isOwner && (
          <div
            className="pt-3 border-t"
            style={{ borderColor: "var(--theme-border-subtle)" }}
          >
            <GenerateForm
              defaultDays={itinerary.totalDays}
              isGenerating={isGenerating}
              error={genError}
              submitLabel="Regenerate Itinerary"
              onGenerate={(data) => setPendingRegenPayload(data)}
              onRetry={(data) => setPendingRegenPayload(data)}
              onCancel={() => setShowRegenerate(false)}
            />
          </div>
        )}
      </div>

      {/* Main 2-Column Layout: Day Tabs + Activity List left, Tips right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 space-y-3 min-w-0">
          {/* Day Tabs */}
          {days.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {days.map((day) => {
                const isActive = activeDay?.dayNumber === day.dayNumber;
                return (
                  <button
                    key={day.id}
                    type="button"
                    onClick={() => setSelectedDayNum(day.dayNumber)}
                    className="px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer"
                    style={
                      isActive
                        ? {
                            backgroundColor: "var(--theme-btn-bg, #c8ff00)",
                            borderColor: "var(--theme-border-highlight)",
                            color: "var(--theme-btn-text, #06110d)",
                          }
                        : {
                            backgroundColor: "var(--theme-surface-solid)",
                            borderColor: "var(--theme-border-subtle)",
                            color: "var(--theme-text-muted)",
                          }
                    }
                  >
                    Day {day.dayNumber}
                  </button>
                );
              })}
            </div>
          )}

          {/* Active Day Card with Simple Activity List (no nested cards) */}
          {activeDay && (
            <section
              className="rounded-2xl border p-4 space-y-3 shadow-sm"
              style={{
                backgroundColor: "var(--theme-surface-solid)",
                borderColor: "var(--theme-border)",
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b" style={{ borderColor: "var(--theme-border-subtle)" }}>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="text-xs font-extrabold uppercase tracking-wider"
                      style={{ color: "var(--theme-text-muted)" }}
                    >
                      Day {activeDay.dayNumber}
                    </span>
                    {activeDay.date && (
                      <span
                        className="text-[11px] font-semibold inline-flex items-center gap-1"
                        style={{ color: "var(--theme-text-muted)" }}
                      >
                        <Calendar className="h-3 w-3" />
                        {new Date(activeDay.date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <h3
                    className="text-sm sm:text-base font-extrabold mt-0.5"
                    style={{ color: "var(--theme-text-main)" }}
                  >
                    {activeDay.title}
                  </h3>
                  {activeDay.summary && (
                    <p
                      className="text-xs mt-0.5"
                      style={{ color: "var(--theme-text-muted)" }}
                    >
                      {activeDay.summary}
                    </p>
                  )}
                </div>

                {(() => {
                  const dayCost = (activeDay.items || []).reduce(
                    (sum, it) => sum + (it.estimatedCost || 0),
                    0,
                  );
                  return dayCost > 0 ? (
                    <span
                      className="text-xs font-bold px-2.5 py-1 rounded-xl shrink-0"
                      style={{
                        backgroundColor: "var(--theme-elevated)",
                        color: "var(--theme-text-main)",
                      }}
                    >
                      NPR {dayCost.toLocaleString()}
                    </span>
                  ) : null;
                })()}
              </div>

              <div
                className="divide-y"
                style={{ borderColor: "var(--theme-border-subtle)" }}
              >
                {(activeDay.items || []).map((item) => (
                  <ItineraryItemRow
                    key={item.id}
                    item={item}
                    isOwner={isOwner}
                    isSaving={isUpdatingItem && savingItemId === item.id}
                    onSave={handleSaveItem}
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Side: Travel Tips */}
        <aside className="lg:col-span-4 space-y-3 min-w-0">
          <div
            className="rounded-2xl border p-4 space-y-3 shadow-sm"
            style={{
              backgroundColor: "var(--theme-surface-solid)",
              borderColor: "var(--theme-border)",
            }}
          >
            <div className="flex items-center gap-2">
              <Lightbulb
                className="h-4 w-4"
                style={{ color: "var(--theme-border-highlight)" }}
              />
              <h3
                className="text-sm font-extrabold"
                style={{ color: "var(--theme-text-main)" }}
              >
                Travel Tips
              </h3>
            </div>

            {tips.length > 0 ? (
              <ul
                className="divide-y text-xs leading-relaxed"
                style={{ borderColor: "var(--theme-border-subtle)" }}
              >
                {tips.map((tip, idx) => (
                  <li
                    key={idx}
                    className="py-2 first:pt-0 last:pb-0"
                    style={{ color: "var(--theme-text-main)" }}
                  >
                    {tip}
                  </li>
                ))}
              </ul>
            ) : (
              <p
                className="text-xs"
                style={{ color: "var(--theme-text-muted)" }}
              >
                No extra tips for this trip.
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* Confirmation: Regenerate (replaces all edits) */}
      <DeleteConfirmationModal
        isOpen={Boolean(pendingRegenPayload)}
        onClose={() => setPendingRegeneratePayload(null)}
        onConfirm={() => {
          if (pendingRegenPayload) {
            generateItinerary({ groupId: group.id, data: pendingRegenPayload });
          }
        }}
        title="Regenerate Itinerary?"
        description="Regenerating creates a fresh AI schedule and replaces all manual edits made to existing activities."
        itemName={`${group.destination.name} itinerary`}
        confirmText="Regenerate"
        isLoading={isGenerating}
      />

      {/* Confirmation: Delete Itinerary */}
      <DeleteConfirmationModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={() => deleteItinerary(group.id)}
        title="Delete Itinerary?"
        description="Are you sure you want to delete this generated itinerary? You can regenerate a new one anytime."
        itemName={`${itinerary.totalDays}-day ${group.destination.name} itinerary`}
        confirmText="Delete Itinerary"
        isLoading={isDeleting}
      />
    </div>
  );
}

export default ItineraryPanel;
