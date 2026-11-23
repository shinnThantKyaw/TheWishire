"use client";

import { CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface FieldHelpProps {
  /** Dialog heading — usually the field label. */
  title: string;
  /** Explanation body — one short paragraph, plain language. */
  children: React.ReactNode;
}

/**
 * The "?" affordance next to every builder field. Sits beside the Label
 * (never inside it — a button inside a label would also fire the
 * label's focus/click behavior on the input).
 */
export const FieldHelp = ({ title, children }: FieldHelpProps) => (
  <Dialog>
    <DialogTrigger
      render={
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={`Help for ${title}`}
          className="text-muted-foreground hover:text-foreground"
        />
      }
    >
      <CircleHelp aria-hidden className="size-3.5" />
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{children}</DialogDescription>
      </DialogHeader>
    </DialogContent>
  </Dialog>
);
