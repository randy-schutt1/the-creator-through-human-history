"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
  DialogFooter, DialogClose, DialogTrigger,
} from "@/components/ui/dialog";
import { deleteRecord } from "@/server/record-actions";
import type { ModuleKey } from "@/server/schema";

export function DeleteButton({
  module,
  id,
  redirectTo,
  label,
}: {
  module: ModuleKey;
  id: string;
  redirectTo: string;
  label: string;
}) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  const onDelete = async () => {
    setPending(true);
    const res = await deleteRecord(module, id);
    setPending(false);
    if (!res.ok) {
      toast.error(res.error ?? "Delete failed");
      return;
    }
    toast.success(`${label} deleted`);
    router.push(redirectTo);
    router.refresh();
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-blocked hover:text-blocked">
          <Trash2 className="h-4 w-4" /> Delete
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Delete this {label.toLowerCase()}?</DialogTitle>
          <DialogDescription>
            This permanently removes the record. This action cannot be undone. Consider
            exporting a backup first.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button variant="destructive" onClick={onDelete} disabled={pending}>
            {pending ? "Deleting…" : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
