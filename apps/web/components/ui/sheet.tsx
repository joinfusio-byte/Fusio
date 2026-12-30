"use client";
// shadcn/ui sheet (MIT, github.com/shadcn-ui/ui), styled with Fusio's own classes. See THIRD_PARTY_NOTICES.md.
import * as SheetPrimitive from "@radix-ui/react-dialog";
import type { ComponentProps } from "react";

export const Sheet = SheetPrimitive.Root;
export const SheetTrigger = SheetPrimitive.Trigger;
export const SheetClose = SheetPrimitive.Close;
export const SheetTitle = SheetPrimitive.Title;

export function SheetContent({ className = "", children, ...props }: ComponentProps<typeof SheetPrimitive.Content>) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Overlay className="fx-overlay" />
      <SheetPrimitive.Content className={`fx-sheet ${className}`} aria-describedby={undefined} {...props}>{children}</SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}
