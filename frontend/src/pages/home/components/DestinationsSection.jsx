import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Mountain, AlertTriangle, ArrowRight } from 'lucide-react';
import { useDestinations } from '@/hooks/useDestinations';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

const DIFFICULTY_STYLES = {
  EASY: {
    bg: 'rgba(34,197,94,0.88)',
    color: '#ffffff',
  },
  MODERATE: {
    bg: 'rgba(234,179,8,0.9)',
    color: '#06110d',
  },
  HARD: {
    bg: 'rgba(239,68,68,0.9)',
    color: '#ffffff',
  },
};

export default function DestinationsSection() {
  const { data, isLoading, isError, error, refetch } = useDestinations({
    page: 1,
    limit: 4,
    sortBy: 'createdAt',
    order: 'asc',
  });

  const destinations = data?.data ?? [];
  const totalCount = data?.pagination?.total ?? 0;

  return (
    <section className="py-24 px-4" style={{ background: 'var(--theme-elevated)' }}>
      <div className="max-w-6xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-14">
          <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: 'var(--theme-primary)' }}>
            Top Destinations
          </p>
          <h2 className="text-3xl font-extrabold" style={{ letterSpacing: '-0.02em' }}>
            Discover Nepal's finest destinations
          </h2>
          <p className="mt-3 text-sm max-w-xl mx-auto" style={{ color: 'var(--theme-text-muted)' }}>
            From Himalayan giants to jungle safaris — Nepal packs an extraordinary range of experiences into one small country.
          </p>
        </div>

        {/* Loading Skeletons */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl overflow-hidden border p-4 space-y-3"
                style={{
                  background: 'var(--theme-surface)',
                  borderColor: 'var(--theme-border-subtle)',
                }}
              >
                <Skeleton className="h-48 w-full rounded-xl" />
                <Skeleton className="h-4 w-2/3 rounded-md" />
                <Skeleton className="h-3 w-1/2 rounded-md" />
                <Skeleton className="h-3 w-full rounded-md" />
                <Skeleton className="h-3 w-5/6 rounded-md" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && isError && (
          <div
            className="rounded-2xl border p-10 text-center space-y-3"
            style={{
              background: 'var(--theme-surface)',
              borderColor: 'var(--theme-border-subtle)',
            }}
          >
            <AlertTriangle className="h-8 w-8 text-red-400 mx-auto" />
            <div>
              <h3 className="text-sm font-bold" style={{ color: 'var(--theme-text-main)' }}>
                Could not load destinations
              </h3>
              <p className="text-xs mt-1 max-w-md mx-auto" style={{ color: 'var(--theme-text-muted)' }}>
                {error?.message || 'Unable to fetch destinations right now.'}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="rounded-xl text-xs font-bold cursor-pointer"
            >
              Try Again
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !isError && destinations.length === 0 && (
          <div
            className="rounded-2xl border p-10 text-center space-y-2"
            style={{
              background: 'var(--theme-surface)',
              borderColor: 'var(--theme-border-subtle)',
            }}
          >
            <Mountain className="h-9 w-9 mx-auto opacity-35" style={{ color: 'var(--theme-text-muted)' }} />
            <h3 className="text-sm font-bold" style={{ color: 'var(--theme-text-main)' }}>
              No destinations available yet
            </h3>
            <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--theme-text-muted)' }}>
              Destinations added to the platform will appear here automatically.
            </p>
          </div>
        )}

        {/* Destination Grid */}
        {!isLoading && !isError && destinations.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {destinations.map((d) => {
                const diffStyle = DIFFICULTY_STYLES[d.difficulty] || DIFFICULTY_STYLES.EASY;
                const badgeLabel = d.tags?.[0] || d.difficulty;
                const durationLabel = `${d.durationDays} ${d.durationDays === 1 ? 'day' : 'days'}`;

                return (
                  <Link
                    key={d.id}
                    to={`/explore/${d.id}`}
                    className="group rounded-2xl overflow-hidden border flex flex-col justify-between transition-all duration-250 hover:-translate-y-2 hover:shadow-2xl"
                    style={{
                      background: 'var(--theme-surface)',
                      borderColor: 'var(--theme-border-subtle)',
                      boxShadow: 'var(--theme-card-shadow)',
                    }}
                  >
                    <div>
                      {/* Photo */}
                      <div
                        className="relative h-52 overflow-hidden"
                        style={{ backgroundColor: 'var(--theme-elevated)' }}
                      >
                        {d.imageUrl ? (
                          <img
                            src={d.imageUrl}
                            alt={d.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Mountain className="h-10 w-10 opacity-30" style={{ color: 'var(--theme-text-muted)' }} />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

                        {/* Primary tag / difficulty pill */}
                        <span
                          className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-sm"
                          style={{
                            background: diffStyle.bg,
                            color: diffStyle.color,
                          }}
                        >
                          {badgeLabel}
                        </span>

                        {/* Duration pill */}
                        <span
                          className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold text-white"
                          style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
                        >
                          <Clock className="h-3 w-3" />
                          {durationLabel}
                        </span>
                      </div>

                      {/* Text */}
                      <div className="p-4">
                        <div className="mb-0.5">
                          <h3 className="font-extrabold text-sm line-clamp-1" style={{ color: 'var(--theme-text-main)' }}>
                            {d.name}
                          </h3>
                          <p
                            className="text-[11px] font-medium flex items-center gap-1 mt-0.5"
                            style={{ color: 'var(--theme-text-muted)' }}
                          >
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span className="truncate">{d.region}</span>
                          </p>
                        </div>
                        {d.description && (
                          <p className="mt-2 text-xs leading-relaxed line-clamp-3" style={{ color: 'var(--theme-text-muted)' }}>
                            {d.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {d.estimatedBudget != null && (
                      <div
                        className="px-4 py-3 border-t flex items-center justify-between text-[11px] font-bold"
                        style={{
                          borderColor: 'var(--theme-border-subtle)',
                          color: 'var(--theme-text-main)',
                        }}
                      >
                        <span>NPR {Number(d.estimatedBudget).toLocaleString()}</span>
                        <span
                          className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
                          style={{ color: 'var(--theme-primary)' }}
                        >
                          Explore <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="mt-10 text-center">
              <Button
                asChild
                variant="outline"
                className="rounded-xl font-bold text-xs cursor-pointer"
              >
                <Link to="/explore">
                  {totalCount > 4
                    ? `Explore all ${totalCount} destinations`
                    : 'Explore all destinations'}
                  <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                </Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
