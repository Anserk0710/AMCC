"use client";

import { TicketStatus } from "@prisma/client";
import { useFormStatus } from "react-dom";
import { ArrowRight, Loader2, UserPlus, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { assignTicketAction, changeTicketStatusAction } from "../action";

function nextStatus(current: TicketStatus): TicketStatus | null {
  switch (current) {
    case TicketStatus.OPEN:
      return TicketStatus.ASSIGNED;
    case TicketStatus.ASSIGNED:
      return TicketStatus.IN_PROGRESS;
    case TicketStatus.IN_PROGRESS:
      return TicketStatus.RESOLVED;
    case TicketStatus.RESOLVED:
      return TicketStatus.CLOSED;
    default:
      return null;
  }
}

function PendingBtn({
  children,
  variant = "outline",
  className,
}: {
  children: React.ReactNode;
  variant?: "outline" | "default" | "secondary" | "destructive";
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant={variant}
      className={className}
      disabled={pending}
    >
      {pending ? (
        <span className="inline-flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Updating...
        </span>
      ) : (
        children
      )}
    </Button>
  );
}

export default function TicketQuickActions({
  orgSlug,
  ticketId,
  status,
  userId,
  assigneeUserId,
  canAssignSelf,
}: {
  orgSlug: string;
  ticketId: string;
  status: TicketStatus;
  userId: string;
  assigneeUserId: string | null;
  canAssignSelf: boolean;
}) {
  const nxt = nextStatus(status);

  return (
    <div className="flex flex-wrap gap-2">
      {nxt ? (
        <form action={changeTicketStatusAction.bind(null, orgSlug, ticketId)}>
          <input type="hidden" name="status" value={nxt} />
          <PendingBtn
            variant="outline"
            className="web3-btn-outline web3-ring rounded-2xl"
          >
            <span className="inline-flex items-center gap-2">
              Move to {nxt} <ArrowRight className="h-4 w-4" />
            </span>
          </PendingBtn>
        </form>
      ) : null}

      {canAssignSelf ? (
        assigneeUserId === userId ? (
          <form action={assignTicketAction.bind(null, orgSlug, ticketId)}>
            <input type="hidden" name="assigneeUserId" value="" />
            <PendingBtn
              variant="outline"
              className="web3-btn-outline web3-ring rounded-2xl"
            >
              <span className="inline-flex items-center gap-2">
                <UserX className="h-4 w-4" /> Unassign
              </span>
            </PendingBtn>
          </form>
        ) : (
          <form action={assignTicketAction.bind(null, orgSlug, ticketId)}>
            <input type="hidden" name="assigneeUserId" value={userId} />
            <PendingBtn
              variant="outline"
              className="web3-btn-outline web3-ring rounded-2xl"
            >
              <span className="inline-flex items-center gap-2">
                <UserPlus className="h-4 w-4" /> Assign to me
              </span>
            </PendingBtn>
          </form>
        )
      ) : null}
    </div>
  );
}
