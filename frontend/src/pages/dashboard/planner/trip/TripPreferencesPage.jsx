import { Info } from "lucide-react";
import { InlinePreferenceForm, GroupConsensusPanel } from "./components";
import { useTripContext } from "./useTripContext";

export default function TripPreferencesPage() {
  const { groupId, group, currentUser, myPreference, votesData } =
    useTripContext();

  return (
    <div className="space-y-4">
      {/* Note about match updates */}
      <div
        className="rounded-xl border px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium"
        style={{
          backgroundColor: "var(--theme-elevated)",
          borderColor: "var(--theme-border-subtle)",
          color: "var(--theme-text-muted)",
        }}
      >
        <Info className="h-4 w-4 shrink-0" style={{ color: "var(--theme-text-main)" }} />
        <span>
          Changing your budget, duration, difficulty, or interests can change the
          group&apos;s recommended destination matches.
        </span>
      </div>

      {/* 2-Column Layout: My Form left, Group Preferences right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 min-w-0">
          <InlinePreferenceForm
            groupId={groupId}
            initialPreference={myPreference}
          />
        </div>

        <aside className="lg:col-span-5 min-w-0">
          <GroupConsensusPanel
            group={group}
            currentUserId={currentUser?.id}
            votesData={votesData}
          />
        </aside>
      </div>
    </div>
  );
}
