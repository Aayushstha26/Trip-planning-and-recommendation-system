import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Users } from "lucide-react";
import { useAppSelector } from "@/store/hooks";
import { Button } from "@/components/ui/button";

export function TripAssignmentCard() {
  const { pathname } = useLocation();
  const currentUser = useAppSelector((state) => state.auth.user);

  return (
    <div
      className="rounded-3xl border p-6 space-y-4"
      style={{
        backgroundColor: "var(--theme-surface-solid)",
        borderColor: "var(--theme-border)",
      }}
    >
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <Users
            className="h-4 w-4"
            style={{ color: "var(--theme-border-highlight)" }}
          />
          <h2
            className="text-base font-extrabold"
            style={{ color: "var(--theme-text-main)" }}
          >
            Plan a Group Trip
          </h2>
        </div>
        <p
          className="text-xs leading-relaxed"
          style={{ color: "var(--theme-text-muted)" }}
        >
          {currentUser
            ? "Create or open a trip group in the Planner, collect everyone's preferences, and let the recommendation engine match the best route for your group."
            : "Sign in to create a trip group, gather your friends' preferences, and get smart group destination recommendations."}
        </p>
      </div>

      {currentUser ? (
        <Button
          asChild
          className="w-full h-10 rounded-xl font-bold text-xs cursor-pointer"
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
      ) : (
        <div className="space-y-2.5">
          <Button
            asChild
            className="w-full h-10 rounded-xl font-bold text-xs cursor-pointer"
            style={{
              backgroundColor: "var(--theme-btn-bg, #c8ff00)",
              color: "var(--theme-btn-text, #06110d)",
            }}
          >
            <Link to="/login" state={{ from: pathname }}>
              Sign In to Plan a Trip
              <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="w-full h-10 rounded-xl font-bold text-xs cursor-pointer"
          >
            <Link to="/signup">Create Free Account</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
