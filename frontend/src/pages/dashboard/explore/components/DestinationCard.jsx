import { MapPin, Clock, Wallet, Mountain, ArrowUpRight } from "lucide-react";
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

const formatSeasonShort = (month) =>
  month ? month.slice(0, 1) + month.slice(1, 3).toLowerCase() : "";

export function DestinationCard({ destination, onSelect }) {
  const diff = DIFFICULTY_STYLES[destination.difficulty] || DIFFICULTY_STYLES.EASY;
  const seasons = Array.isArray(destination.bestSeasons)
    ? destination.bestSeasons
    : [];
  const tags = Array.isArray(destination.tags) ? destination.tags : [];

  return (
    <article
      onClick={() => onSelect(destination)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(destination);
        }
      }}
      role="button"
      tabIndex={0}
      className="group rounded-3xl border overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-sm hover:shadow-xl cursor-pointer text-left"
      style={{
        backgroundColor: "var(--theme-surface-solid)",
        borderColor: "var(--theme-border)",
        boxShadow: "var(--theme-card-shadow)",
      }}
    >
      <div>
        {/* Cover Image */}
        <div
          className="relative h-48 w-full overflow-hidden"
          style={{ backgroundColor: "var(--theme-elevated)" }}
        >
          {destination.imageUrl ? (
            <img
              src={destination.imageUrl}
              alt={destination.name}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-1.5">
              <Mountain
                className="h-9 w-9 opacity-30"
                style={{ color: "var(--theme-text-muted)" }}
              />
              <span
                className="text-[11px] font-semibold opacity-60"
                style={{ color: "var(--theme-text-muted)" }}
              >
                No cover photo
              </span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent pointer-events-none" />

          {/* Difficulty & Altitude Badges */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <Badge
              className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 backdrop-blur-md"
              style={{
                backgroundColor: diff.bg,
                color: diff.color,
                border: `1px solid ${diff.border}`,
              }}
            >
              {destination.difficulty}
            </Badge>

            {destination.maxAltitudeM != null && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-black/55 text-white backdrop-blur-md border border-white/15">
                <Mountain className="h-3 w-3" />
                {Number(destination.maxAltitudeM).toLocaleString()} m
              </span>
            )}
          </div>

          {/* Region pill */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-white bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 truncate">
              <MapPin className="h-3 w-3 shrink-0 text-emerald-400" />
              <span className="truncate">{destination.region}</span>
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h3
              className="text-base font-extrabold tracking-tight line-clamp-1 group-hover:underline"
              style={{ color: "var(--theme-text-main)" }}
            >
              {destination.name}
            </h3>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 opacity-50 group-hover:opacity-100 transition-opacity"
              style={{ color: "var(--theme-text-main)" }}
            />
          </div>

          {destination.description && (
            <p
              className="text-xs leading-relaxed line-clamp-2"
              style={{ color: "var(--theme-text-muted)" }}
            >
              {destination.description}
            </p>
          )}

          {/* Budget & Duration */}
          <div
            className="flex flex-wrap items-center gap-4 text-xs font-bold pt-1"
            style={{ color: "var(--theme-text-main)" }}
          >
            <span className="inline-flex items-center gap-1.5">
              <Wallet
                className="h-3.5 w-3.5"
                style={{ color: "var(--theme-text-muted)" }}
              />
              NPR {Number(destination.estimatedBudget).toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock
                className="h-3.5 w-3.5"
                style={{ color: "var(--theme-text-muted)" }}
              />
              {destination.durationDays}{" "}
              {destination.durationDays === 1 ? "day" : "days"}
            </span>
          </div>
        </div>
      </div>

      {/* Footer: Seasons & Tags */}
      {(seasons.length > 0 || tags.length > 0) && (
        <div
          className="px-5 pb-5 pt-3 border-t space-y-2.5"
          style={{ borderColor: "var(--theme-border-subtle)" }}
        >
          {seasons.length > 0 && (
            <div className="flex items-center flex-wrap gap-1.5">
              <span
                className="text-[10px] font-bold uppercase tracking-wider mr-0.5"
                style={{ color: "var(--theme-text-muted)" }}
              >
                Best:
              </span>
              {seasons.slice(0, 4).map((m) => (
                <span
                  key={m}
                  className="text-[10px] font-bold px-2 py-0.5 rounded-md"
                  style={{
                    backgroundColor: "var(--theme-elevated)",
                    color: "var(--theme-text-main)",
                  }}
                >
                  {formatSeasonShort(m)}
                </span>
              ))}
              {seasons.length > 4 && (
                <span
                  className="text-[10px] font-semibold"
                  style={{ color: "var(--theme-text-muted)" }}
                >
                  +{seasons.length - 4}
                </span>
              )}
            </div>
          )}

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tags.slice(0, 3).map((t) => (
                <span
                  key={t}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full border"
                  style={{
                    backgroundColor: "transparent",
                    borderColor: "var(--theme-border-subtle)",
                    color: "var(--theme-text-muted)",
                  }}
                >
                  #{t}
                </span>
              ))}
              {tags.length > 3 && (
                <span
                  className="text-[10px] font-semibold px-1.5 py-0.5"
                  style={{ color: "var(--theme-text-muted)" }}
                >
                  +{tags.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export default DestinationCard;
