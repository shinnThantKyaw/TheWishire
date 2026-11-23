"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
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
    <Button size={size} className={className} render={<Link href="/dashboard/create" />}>
      <Plus className="mr-1.5 h-4 w-4" />
      {t("New Wish", "Wish အသစ်ဖန်တီးမယ်")}
    </Button>
  );
};
