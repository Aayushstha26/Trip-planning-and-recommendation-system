import { useState } from "react";
import { ChevronDown, ChevronUp, UserX, Users } from "lucide-react";

export const GroupConsensusPanel = ({
  group,
  currentUserId,
  isOwner = false,
  votesData = null,
  onRemoveMember,
}) => {
  const [expandedMemberId, setExpandedMemberId] = useState(null);

  const members = group?.members || [];
  const submittedCount = members.filter((m) => Boolean(m.preference)).length;

  // Map userId -> voted destination name from tally
  const voteByUserId = new Map();
  for (const entry of votesData?.tally || []) {
    for (const voter of entry.voters || []) {
      voteByUserId.set(voter.userId, entry.destination?.name || "Voted");
    }
  }

  const toggleExpand = (id) => {
    setExpandedMemberId((prev) => (prev === id ? null : id));
  };

  return (
    <div
      className="rounded-2xl border shadow-sm overflow-hidden"
      style={{
        backgroundColor: "var(--theme-surface-solid)",
        borderColor: "var(--theme-border)",
      }}
    >
      {/* Header */}
      <div
        className="px-4 py-3 border-b flex items-center justify-between gap-2"
        style={{ borderColor: "var(--theme-border-subtle)" }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Users
            className="h-4 w-4 shrink-0"
            style={{ color: "var(--theme-text-muted)" }}
          />
          <div>
            <h2
              className="text-sm font-extrabold"
              style={{ color: "var(--theme-text-main)" }}
            >
              Group Preferences
            </h2>
            <p
              className="text-[11px]"
              style={{ color: "var(--theme-text-muted)" }}
            >
              {submittedCount} of {members.length} submitted · Click a traveler
              to expand details
            </p>
          </div>
        </div>
      </div>

      {/* Member List */}
      <div className="p-2.5 space-y-1.5">
        {members.map((member) => {
          const user = member.user || {};
          const pref = member.preference;
          const isExpanded = expandedMemberId === member.id;
          const isMemberOwner = member.role === "OWNER";
          const isCurrentUser = member.userId === currentUserId;
          const votedDestName = voteByUserId.get(member.userId);

          return (
            <div
              key={member.id}
              className="rounded-xl border transition-all overflow-hidden"
              style={{
                backgroundColor: "var(--theme-elevated)",
                borderColor: isExpanded
                  ? "var(--theme-border-highlight)"
                  : "var(--theme-border-subtle)",
              }}
            >
              <div className="p-2.5 flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => pref && toggleExpand(member.id)}
                  disabled={!pref}
                  className={`flex-1 min-w-0 flex items-start gap-2.5 text-left ${
                    pref ? "cursor-pointer" : "cursor-default"
                  }`}
                >
                  <div
                    className="h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 mt-0.5"
                    style={{
                      backgroundColor: "var(--theme-surface)",
                      color: "var(--theme-text-main)",
                    }}
                  >
                    {(user.name || user.email || "U").charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center flex-wrap gap-1.5">
                      <span
                        className="text-xs font-bold truncate"
                        style={{ color: "var(--theme-text-main)" }}
                      >
                        {user.name || "Member"}
                      </span>
                      {isCurrentUser && (
                        <span
                          className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                          style={{
                            backgroundColor: "var(--theme-surface)",
                            color: "var(--theme-text-muted)",
                          }}
                        >
                          You
                        </span>
                      )}
                      {isMemberOwner && (
                        <span
                          className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded"
                          style={{
                            backgroundColor: "var(--theme-btn-bg, #c8ff00)",
                            color: "var(--theme-btn-text, #06110d)",
                          }}
                        >
                          Owner
                        </span>
                      )}
                    </div>

                    {/* Status Row: Preferences + Vote */}
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                      <span
                        className={`px-2 py-0.5 rounded-md ${
                          pref
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        }`}
                      >
                        {pref ? "Prefs ready" : "Prefs pending"}
                      </span>

                      {votesData && (
                        <span
                          className="px-2 py-0.5 rounded-md truncate max-w-[170px]"
                          style={{
                            backgroundColor: "var(--theme-surface)",
                            color: votedDestName
                              ? "var(--theme-text-main)"
                              : "var(--theme-text-muted)",
                          }}
                          title={votedDestName ? `Voted: ${votedDestName}` : "Not voted"}
                        >
                          {votedDestName ? `Voted: ${votedDestName}` : "Not voted"}
                        </span>
                      )}
                    </div>
                  </div>

                  {pref && (
                    <span className="mt-1 shrink-0" style={{ color: "var(--theme-text-muted)" }}>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </span>
                  )}
                </button>

                {isOwner && !isMemberOwner && onRemoveMember && (
                  <button
                    type="button"
                    onClick={() => onRemoveMember(member)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
                    title="Remove member"
                  >
                    <UserX className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Expandable Preference Details */}
              {isExpanded && pref && (
                <div
                  className="px-3 pb-3 pt-2 border-t space-y-1.5"
                  style={{ borderColor: "var(--theme-border-subtle)" }}
                >
                  <div
                    className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]"
                    style={{ color: "var(--theme-text-muted)" }}
                  >
                    <span>
                      Budget:{" "}
                      <strong style={{ color: "var(--theme-text-main)" }}>
                        NPR {Number(pref.budget).toLocaleString()}
                      </strong>
                    </span>
                    <span>
                      Max days:{" "}
                      <strong style={{ color: "var(--theme-text-main)" }}>
                        {pref.maxDurationDays}
                      </strong>
                    </span>
                    <span>
                      Difficulty:{" "}
                      <strong style={{ color: "var(--theme-text-main)" }}>
                        {pref.difficulty}
                      </strong>
                    </span>
                    {pref.preferredSeason && (
                      <span>
                        Month:{" "}
                        <strong style={{ color: "var(--theme-text-main)" }}>
                          {pref.preferredSeason}
                        </strong>
                      </span>
                    )}
                  </div>

                  {Array.isArray(pref.interests) && pref.interests.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {pref.interests.map((interest) => (
                        <span
                          key={interest}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-lg border"
                          style={{
                            backgroundColor: "var(--theme-surface)",
                            borderColor: "var(--theme-border-subtle)",
                            color: "var(--theme-text-main)",
                          }}
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GroupConsensusPanel;
