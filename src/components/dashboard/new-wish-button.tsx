"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useBuilderText } from "@/lib/builder-text";

export const NewWishButton = ({
  size = "sm",
  className,
}: {
  size?: "sm" | "default" | "lg";
  className?: string;
}) => {
  const t = useBuilderText();
  return (
    <Button
      size={size}
      className={cn(
        "border-0 bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-sm shadow-rose-500/25 transition-all hover:from-rose-600 hover:to-pink-700 hover:shadow-md hover:shadow-rose-500/30",
        className,
      )}
      render={<Link href="/dashboard/create" />}
    >
      <Plus className="mr-1.5 h-4 w-4" />
      {t("New Wish", "Wish အသစ်ဖန်တီးမယ်")}
    </Button>
  );
};
