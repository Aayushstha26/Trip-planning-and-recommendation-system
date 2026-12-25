import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Check,
  Copy,
  KeyRound,
  Loader2,
  LogOut,
  MoreHorizontal,
  Trash2,
  UserX,
} from "lucide-react";
import {
  useDeleteGroup,
  useLeaveGroup,
  useRemoveMember,
} from "@/hooks/useGroup";
import { Button } from "@/components/ui/button";
import DeleteConfirmationModal from "@/components/common/DeleteConfirmationModal";
import { useTripContext } from "./useTripContext";

export default function TripMembersPage() {
  const navigate = useNavigate();
  const { groupId, group, currentUser, isOwner, members } = useTripContext();

  const [copiedCode, setCopiedCode] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const { mutate: deleteGroup, isPending: isDeleting } = useDeleteGroup({
    onSuccess: () => {
      toast.success("Trip deleted successfully");
      navigate("/dashboard/planner");
    },
    onError: (err) => toast.error(err?.message || "Failed to delete trip"),
  });

  const { mutate: leaveGroup, isPending: isLeaving } = useLeaveGroup({
    onSuccess: () => {
      toast.success("You left the trip successfully");
      navigate("/dashboard/planner");
    },
    onError: (err) => toast.error(err?.message || "Failed to leave trip"),
  });

  const { mutate: removeMember, isPending: isRemoving } = useRemoveMember({
    onSuccess: () => {
      toast.success("Member removed successfully");
      setMemberToRemove(null);
    },
    onError: (err) => toast.error(err?.message || "Failed to remove member"),
  });

  const handleCopyCode = async () => {
    if (!group?.inviteCode) return;
    try {
      await navigator.clipboard.writeText(group.inviteCode);
      setCopiedCode(true);
      toast.success("Invite code copied to clipboard");
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      toast.error("Failed to copy invite code");
    }
  };

  return (
    <div className="space-y-4">
      {/* Invite Code Card + "..." Trip Menu */}
      <section
        className="rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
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
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h2
              className="text-sm font-extrabold"
              style={{ color: "var(--theme-text-main)" }}
            >
              Invite Travelers
            </h2>
            <p
              className="text-xs mt-0.5"
              style={{ color: "var(--theme-text-muted)" }}
            >
              Share this code so friends can join via{" "}
              <strong>Join with Code</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <div
            className="px-3.5 py-2 rounded-xl border flex items-center gap-2.5"
            style={{
              backgroundColor: "var(--theme-elevated)",
              borderColor: "var(--theme-border-subtle)",
            }}
          >
            <span
              className="font-mono text-sm font-black tracking-wider"
              style={{ color: "var(--theme-text-main)" }}
            >
              {group.inviteCode}
            </span>
            <Button
              type="button"
              size="sm"
              onClick={handleCopyCode}
              className="h-7 px-2.5 rounded-lg font-bold text-xs cursor-pointer"
              style={{
                backgroundColor: "var(--theme-btn-bg, #c8ff00)",
                color: "var(--theme-btn-text, #06110d)",
              }}
            >
              {copiedCode ? (
                <>
                  <Check className="h-3 w-3 mr-1" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 mr-1" />
                  Copy
                </>
              )}
            </Button>
          </div>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Trip options"
              className="h-10 w-10 rounded-xl border flex items-center justify-center cursor-pointer transition-opacity hover:opacity-80"
              style={{
                backgroundColor: "var(--theme-elevated)",
                borderColor: "var(--theme-border-subtle)",
                color: "var(--theme-text-main)",
              }}
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div
                className="absolute right-0 mt-2 w-44 rounded-xl border shadow-lg p-1.5 z-30"
                style={{
                  backgroundColor: "var(--theme-surface-solid)",
                  borderColor: "var(--theme-border)",
                }}
              >
                {isOwner ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setIsDeleteDialogOpen(true);
                    }}
                    className="w-full px-3 py-2 rounded-lg text-left text-xs font-bold text-red-500 hover:bg-red-500/10 flex items-center gap-2 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Trip
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isLeaving}
                    onClick={() => {
                      setMenuOpen(false);
                      leaveGroup(groupId);
                    }}
                    className="w-full px-3 py-2 rounded-lg text-left text-xs font-bold text-red-500 hover:bg-red-500/10 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isLeaving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <LogOut className="h-3.5 w-3.5" />
                    )}
                    Leave Trip
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Member List with Preference Status & Owner Remove */}
      <section
        className="rounded-2xl border shadow-sm overflow-hidden"
        style={{
          backgroundColor: "var(--theme-surface-solid)",
          borderColor: "var(--theme-border)",
        }}
      >
        <div
          className="px-4 py-3 border-b flex items-center justify-between"
          style={{ borderColor: "var(--theme-border-subtle)" }}
        >
          <div>
            <h2
              className="text-sm font-extrabold"
              style={{ color: "var(--theme-text-main)" }}
            >
              Group Members
            </h2>
            <p
              className="text-xs mt-0.5"
              style={{ color: "var(--theme-text-muted)" }}
            >
              Travelers in this trip and their preference completion status.
            </p>
          </div>
          <span
            className="text-xs font-bold px-2.5 py-1 rounded-xl"
            style={{
              backgroundColor: "var(--theme-elevated)",
              color: "var(--theme-text-main)",
            }}
          >
            {members.length} {members.length === 1 ? "member" : "members"}
          </span>
        </div>

        <div
          className="divide-y"
          style={{ borderColor: "var(--theme-border-subtle)" }}
        >
          {members.map((member) => {
            const memberUser = member.user || {};
            const isMemberOwner = member.role === "OWNER";
            const isCurrentUser = member.userId === currentUser?.id;
            const hasPrefs = Boolean(member.preference);

            return (
              <div
                key={member.id}
                className="px-4 py-2.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="h-9 w-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0"
                    style={{
                      backgroundColor: "var(--theme-elevated)",
                      color: "var(--theme-text-main)",
                    }}
                  >
                    {(memberUser.name || memberUser.email || "U")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-1.5">
                      <span
                        className="text-sm font-bold truncate"
                        style={{ color: "var(--theme-text-main)" }}
                      >
                        {memberUser.name || "Member"}
                      </span>
                      {isCurrentUser && (
                        <span
                          className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                          style={{
                            backgroundColor: "var(--theme-elevated)",
                            color: "var(--theme-text-muted)",
                          }}
                        >
                          You
                        </span>
                      )}
                      {isMemberOwner && (
                        <span
                          className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded"
                          style={{
                            backgroundColor: "var(--theme-btn-bg, #c8ff00)",
                            color: "var(--theme-btn-text, #06110d)",
                          }}
                        >
                          Owner
                        </span>
                      )}
                    </div>
                    {memberUser.email && (
                      <p
                        className="text-xs truncate"
                        style={{ color: "var(--theme-text-muted)" }}
                      >
                        {memberUser.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                      hasPrefs
                        ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/12 text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {hasPrefs ? "Preferences Ready" : "Pending"}
                  </span>

                  {isOwner && !isMemberOwner && (
                    <button
                      type="button"
                      onClick={() => setMemberToRemove(member)}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                      title="Remove member"
                      aria-label={`Remove ${memberUser.name || "member"}`}
                    >
                      <UserX className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Confirmation Modal: Delete Group */}
      <DeleteConfirmationModal
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={() => deleteGroup(groupId)}
        title="Delete Trip Group?"
        description="Are you sure you want to permanently delete this trip group? This action cannot be undone and will remove all members."
        itemName={group.name}
        confirmText="Confirm Delete"
        isLoading={isDeleting}
      />

      {/* Confirmation Modal: Remove Member */}
      <DeleteConfirmationModal
        isOpen={Boolean(memberToRemove)}
        onClose={() => setMemberToRemove(null)}
        onConfirm={() =>
          removeMember({ groupId, userId: memberToRemove?.userId })
        }
        title="Remove Traveler?"
        description="Are you sure you want to remove this traveler from the trip group?"
        itemName={memberToRemove?.user?.name || memberToRemove?.user?.email}
        confirmText="Remove"
        isLoading={isRemoving}
      />
    </div>
  );
}
