import { useState, useEffect } from "react";
import {
  Compass,
  Mountain,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
} from "lucide-react";
import { useDestinations } from "@/hooks/useDestinations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { DestinationCard, DestinationDetailModal } from "./components";

const PAGE_LIMIT = 9;

export default function Explore() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedDestination, setSelectedDestination] = useState(null);

  useEffect(() => {
    const trimmed = search.trim();
    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const queryParams = {
    page,
    limit: PAGE_LIMIT,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  };

  const { data, isLoading, isError, error, refetch } =
    useDestinations(queryParams);

  const destinations = data?.data ?? [];
  const pagination = data?.pagination ?? {};
  const totalPages = pagination.totalPages ?? 1;
  const totalCount = pagination.total ?? 0;

  const hasSearch = Boolean(search.trim());

  const handleSearchChange = (val) => {
    setSearch(val);
    setPage(1);
  };

  const clearSearch = () => {
    setSearch("");
    setDebouncedSearch("");
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 transition-colors">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider mb-1.5">
            <Compass
              className="h-4 w-4"
              style={{ color: "var(--theme-border-highlight)" }}
            />
            <span style={{ color: "var(--theme-text-muted)" }}>
              Destination Explorer
            </span>
          </div>
          <h1
            className="text-2xl sm:text-3xl font-black tracking-tight"
            style={{ color: "var(--theme-text-main)" }}
          >
            Explore Destinations
          </h1>
          <p
            className="text-sm mt-1"
            style={{ color: "var(--theme-text-muted)" }}
          >
            Browse live routes, compare budgets and seasons, and assign a
            destination to your trip.
          </p>
        </div>

        {!isLoading && !isError && (
          <div
            className="self-start sm:self-auto px-3.5 py-2 rounded-2xl border text-xs font-bold"
            style={{
              backgroundColor: "var(--theme-surface-solid)",
              borderColor: "var(--theme-border)",
              color: "var(--theme-text-main)",
            }}
          >
            {totalCount} {totalCount === 1 ? "destination" : "destinations"}
            {hasSearch ? " matching" : " available"}
          </div>
        )}
      </div>

      {/* Search Bar */}
      <div className="relative max-w-xl">
        <Search
          className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4"
          style={{ color: "var(--theme-text-muted)" }}
        />
        <Input
          type="text"
          placeholder="Search by destination name or region..."
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pl-10 pr-9 h-11 rounded-2xl text-sm"
          style={{
            backgroundColor: "var(--theme-surface-solid)",
            borderColor: "var(--theme-border)",
            color: "var(--theme-text-main)",
          }}
        />
        {search && (
          <button
            type="button"
            onClick={clearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:opacity-75 cursor-pointer"
            style={{ color: "var(--theme-text-muted)" }}
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-3xl border overflow-hidden p-4 space-y-3"
              style={{
                backgroundColor: "var(--theme-surface-solid)",
                borderColor: "var(--theme-border)",
              }}
            >
              <Skeleton className="h-44 w-full rounded-2xl" />
              <Skeleton className="h-5 w-2/3 rounded-lg" />
              <Skeleton className="h-4 w-full rounded-lg" />
              <Skeleton className="h-4 w-1/2 rounded-lg" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!isLoading && isError && (
        <div
          className="rounded-3xl border p-12 text-center space-y-3"
          style={{
            backgroundColor: "var(--theme-surface-solid)",
            borderColor: "var(--theme-border)",
          }}
        >
          <AlertTriangle className="h-9 w-9 text-red-400 mx-auto" />
          <div>
            <h2
              className="text-base font-extrabold"
              style={{ color: "var(--theme-text-main)" }}
            >
              Could not load destinations
            </h2>
            <p
              className="text-xs mt-1 max-w-md mx-auto"
              style={{ color: "var(--theme-text-muted)" }}
            >
              {error?.message ||
                "Something went wrong while fetching destinations from the server."}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="rounded-xl font-bold text-xs cursor-pointer"
          >
            Try Again
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && destinations.length === 0 && (
        <div
          className="rounded-3xl border p-12 text-center space-y-3"
          style={{
            backgroundColor: "var(--theme-surface-solid)",
            borderColor: "var(--theme-border)",
          }}
        >
          <Mountain
            className="h-10 w-10 mx-auto opacity-35"
            style={{ color: "var(--theme-text-muted)" }}
          />
          <div>
            <h2
              className="text-base font-extrabold"
              style={{ color: "var(--theme-text-main)" }}
            >
              {hasSearch
                ? "No destinations match your search"
                : "No destinations available yet"}
            </h2>
            <p
              className="text-xs mt-1 max-w-md mx-auto"
              style={{ color: "var(--theme-text-muted)" }}
            >
              {hasSearch
                ? "Try searching with a different destination name or region."
                : "Destinations added by administrators will appear here automatically."}
            </p>
          </div>
          {hasSearch && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={clearSearch}
              className="rounded-xl font-bold text-xs cursor-pointer"
            >
              Clear Search
            </Button>
          )}
        </div>
      )}

      {/* Destinations Grid */}
      {!isLoading && !isError && destinations.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinations.map((dest) => (
              <DestinationCard
                key={dest.id}
                destination={dest}
                onSelect={setSelectedDestination}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p
                className="text-xs font-semibold"
                style={{ color: "var(--theme-text-muted)" }}
              >
                Page {page} of {totalPages} · {totalCount} destinations
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="rounded-xl cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="rounded-xl cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Destination Details Modal */}
      <DestinationDetailModal
        key={selectedDestination?.id || "closed"}
        destination={selectedDestination}
        onClose={() => setSelectedDestination(null)}
      />
    </div>
  );
}
