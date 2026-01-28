"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const UNASSIGNED = "__unassigned__";
const ME = "__me__";

function SubmitBtn() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="outline"
      className="mt-2 w-full web3-btn-outline web3-ring"
      disabled={pending}
    >
      {pending ? (
        <span className="inline-flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          Updating...
        </span>
      ) : (
        "Update Assignee"
      )}
    </Button>
  );
}

export default function AssigneeSelect({
  members,
  currentUserId,
  defaultAssigneeUserId,
}: {
  members: Array<{ userId: string; email: string }>;
  currentUserId: string;
  defaultAssigneeUserId: string | null;
}) {
  const [pick, setPick] = useState<string>(defaultAssigneeUserId ?? UNASSIGNED);

  const effective =
    pick === UNASSIGNED ? "" : pick === ME ? currentUserId : pick;

  return (
    <div>
      {/* nilai real yang dikirim ke server action */}
      <input type="hidden" name="assigneeUserId" value={effective} />

      <Select value={pick} onValueChange={setPick}>
        <SelectTrigger className="h-11 rounded-2xl border-white/10 bg-white/[0.03] text-foreground focus:ring-0">
          <SelectValue placeholder="Select assignee" />
        </SelectTrigger>

        <SelectContent className="border-white/10 bg-background/95 backdrop-blur-xl">
          <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>
          <SelectItem value={ME}>Assign to me</SelectItem>

          {members.map((m) => (
            <SelectItem key={m.userId} value={m.userId}>
              {m.email}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <SubmitBtn />
    </div>
  );
}
