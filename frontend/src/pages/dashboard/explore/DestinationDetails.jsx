import { Link, useLocation, useParams } from "react-router-dom";
import {
  ArrowLeft,
  AlertTriangle,
  Calendar,
  Clock,
  Compass,
  MapPin,
  Mountain,
  Tag,
  Wallet,
} from "lucide-react";
import { useDestinationDetails } from "@/hooks/useDestinations";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TripAssignmentCard } from "./components";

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

const ALL_MONTHS = [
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

const SURFACE_STYLE = {
  backgroundColor: "var(--theme-surface-solid)",
  borderColor: "var(--theme-border)",
};

const formatMonthShort = (m) =>
  m ? m.charAt(0) + m.slice(1, 3).toLowerCase() : "";

function DestinationSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Skeleton className="h-5 w-36 rounded-lg" />
      <Skeleton className="h-72 sm:h-96 w-full rounded-3xl" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <Skeleton className="h-36 w-full rounded-3xl" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 w-full rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-40 w-full rounded-3xl" />
        </div>
        <div className="lg:col-span-4 space-y-6">
          <Skeleton className="h-56 w-full rounded-3xl" />
          <Skeleton className="h-40 w-full rounded-3xl" />
        </div>
      </div>
    </div>
  );
}

function DestinationHero({ dest, diff }) {
  return (
    <div
      className="relative h-72 sm:h-96 w-full rounded-3xl overflow-hidden border shadow-xl"
      style={{
        backgroundColor: "var(--theme-elevated)",
        borderColor: "var(--theme-border)",
      }}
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
            className="h-14 w-14 opacity-30"
            style={{ color: "var(--theme-text-muted)" }}
          />
          <span
            className="text-xs font-semibold opacity-60"
            style={{ color: "var(--theme-text-muted)" }}
          >
            No cover photo available
          </span>
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/15 pointer-events-none" />

      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
        <Badge
          className="text-[11px] font-extrabold uppercase px-3 py-1 backdrop-blur-md"
          style={{
            backgroundColor: diff.bg,
            color: diff.color,
            border: `1px solid ${diff.border}`,
          }}
        >
          {dest.difficulty}
        </Badge>

        {dest.maxAltitudeM != null && (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-black/55 text-white backdrop-blur-md border border-white/15">
            <Mountain className="h-3.5 w-3.5" />
            Max {Number(dest.maxAltitudeM).toLocaleString()} m
          </span>
        )}
      </div>

      <div className="absolute bottom-6 left-6 right-6 space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/95 bg-black/45 backdrop-blur-md px-3 py-1 rounded-xl border border-white/15">
          <MapPin className="h-3.5 w-3.5 text-emerald-400" />
          {dest.region}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
          {dest.name}
        </h1>
      </div>
    </div>
  );
}

function DestinationStats({ dest, diffColor }) {
  const stats = [
    {
      icon: Wallet,
      label: "Est. Budget",
      value: `NPR ${Number(dest.estimatedBudget).toLocaleString()}`,
      sub: "per person",
    },
    {
      icon: Clock,
      label: "Duration",
      value: `${dest.durationDays} ${dest.durationDays === 1 ? "Day" : "Days"}`,
      sub: "recommended pace",
    },
    {
      icon: Mountain,
      label: "Max Altitude",
      value:
        dest.maxAltitudeM != null
          ? `${Number(dest.maxAltitudeM).toLocaleString()} m`
          : "—",
      sub: "highest point",
    },
    {
      icon: Compass,
      label: "Difficulty",
      value: dest.difficulty,
      sub: "trail rating",
      valueColor: diffColor,
    },
  ];

  return (
    <section className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
      {stats.map(({ icon: Icon, label, value, sub, valueColor }) => (
        <div key={label} className="p-4 rounded-2xl border" style={SURFACE_STYLE}>
          <div
            className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider"
            style={{ color: "var(--theme-text-muted)" }}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </div>
          <div
            className="text-base font-black mt-1.5"
            style={{ color: valueColor || "var(--theme-text-main)" }}
          >
            {value}
          </div>
          <span className="text-[11px]" style={{ color: "var(--theme-text-muted)" }}>
            {sub}
          </span>
        </div>
      ))}
    </section>
  );
}

export default function DestinationDetails() {
  const { id } = useParams();
  const { pathname } = useLocation();
  const backPath = pathname.startsWith("/dashboard")
    ? "/dashboard/explore"
    : "/explore";

  const { data: dest, isLoading, isError, error, refetch } =
    useDestinationDetails(id);

  if (isLoading) return <DestinationSkeleton />;

  if (isError || !dest) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <div
          className="h-16 w-16 mx-auto rounded-3xl flex items-center justify-center"
          style={{
            backgroundColor: "var(--theme-elevated)",
            color: "var(--theme-text-main)",
          }}
        >
          <AlertTriangle className="h-8 w-8 text-red-400" />
        </div>
        <h1 className="text-2xl font-black" style={{ color: "var(--theme-text-main)" }}>
          Unable to Load Destination
        </h1>
        <p className="text-sm" style={{ color: "var(--theme-text-muted)" }}>
          {error?.message ||
            "This destination could not be found or is temporarily unavailable."}
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button asChild variant="outline" className="rounded-xl font-bold">
            <Link to={backPath}>
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              Back to Explore
            </Link>
          </Button>
          <Button
            type="button"
            onClick={() => refetch()}
            className="rounded-xl font-bold cursor-pointer"
            style={{
              backgroundColor: "var(--theme-btn-bg, #c8ff00)",
              color: "var(--theme-btn-text, #06110d)",
            }}
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const diff = DIFFICULTY_STYLES[dest.difficulty] || DIFFICULTY_STYLES.EASY;
  const seasons = Array.isArray(dest.bestSeasons) ? dest.bestSeasons : [];
  const tags = Array.isArray(dest.tags) ? dest.tags : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 transition-colors">
      <Link
        to={backPath}
        className="inline-flex items-center gap-1.5 text-xs font-bold transition-colors hover:underline"
        style={{ color: "var(--theme-text-muted)" }}
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Explore Destinations
      </Link>

      <DestinationHero dest={dest} diff={diff} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <section className="rounded-3xl border p-6 space-y-3" style={SURFACE_STYLE}>
            <h2 className="text-base font-extrabold" style={{ color: "var(--theme-text-main)" }}>
              About This Destination
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--theme-text-muted)" }}>
              {dest.description ||
                "Detailed overview for this destination will be available soon."}
            </p>
          </section>

          <DestinationStats dest={dest} diffColor={diff.color} />

          <section className="rounded-3xl border p-6 space-y-4" style={SURFACE_STYLE}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar
                  className="h-4 w-4"
                  style={{ color: "var(--theme-border-highlight)" }}
                />
                <h2 className="text-base font-extrabold" style={{ color: "var(--theme-text-main)" }}>
                  Best Seasons to Visit
                </h2>
              </div>
              <span className="text-xs font-semibold" style={{ color: "var(--theme-text-muted)" }}>
                {seasons.length} optimal {seasons.length === 1 ? "month" : "months"}
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {ALL_MONTHS.map((month) => (
                <div
                  key={month}
                  className="px-3 py-2 rounded-xl border text-center text-xs font-bold transition-colors"
                  style={
                    seasons.includes(month)
                      ? {
                          backgroundColor: "rgba(34,197,94,0.12)",
                          borderColor: "rgba(34,197,94,0.35)",
                          color: "#22c55e",
                        }
                      : {
                          backgroundColor: "var(--theme-elevated)",
                          borderColor: "var(--theme-border-subtle)",
                          color: "var(--theme-text-muted)",
                          opacity: 0.55,
                        }
                  }
                >
                  {formatMonthShort(month)}
                </div>
              ))}
            </div>
          </section>

          {tags.length > 0 && (
            <section className="rounded-3xl border p-6 space-y-3" style={SURFACE_STYLE}>
              <div className="flex items-center gap-2">
                <Tag
                  className="h-4 w-4"
                  style={{ color: "var(--theme-border-highlight)" }}
                />
                <h2 className="text-base font-extrabold" style={{ color: "var(--theme-text-main)" }}>
                  Experiences & Highlights
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="px-3.5 py-1.5 rounded-full text-xs font-semibold border"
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
            </section>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <TripAssignmentCard />

          <div className="rounded-3xl border p-6 space-y-3" style={SURFACE_STYLE}>
            <h2 className="text-sm font-extrabold" style={{ color: "var(--theme-text-main)" }}>
              Location Details
            </h2>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span style={{ color: "var(--theme-text-muted)" }}>Region</span>
                <span className="font-bold text-right" style={{ color: "var(--theme-text-main)" }}>
                  {dest.region}
                </span>
              </div>
              {dest.latitude != null && dest.longitude != null && (
                <div className="flex items-center justify-between gap-2">
                  <span style={{ color: "var(--theme-text-muted)" }}>Coordinates</span>
                  <span className="font-mono font-bold" style={{ color: "var(--theme-text-main)" }}>
                    {Number(dest.latitude).toFixed(4)}, {Number(dest.longitude).toFixed(4)}
                  </span>
                </div>
              )}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled
              title="Map preview coming soon"
              className="w-full mt-2 rounded-xl font-bold text-xs opacity-60 cursor-not-allowed"
            >
              <MapPin className="h-3.5 w-3.5 mr-1.5" />
              Map Preview Coming Soon
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
