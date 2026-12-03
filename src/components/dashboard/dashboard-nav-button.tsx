"use client";

import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBuilderText } from "@/lib/builder-text";

export const DashboardNavButton = ({
  size = "sm",
  className,
}: {
  size?: "sm" | "default" | "lg";
  className?: string;
}) => {
  const t = useBuilderText();
  return (
    <Button
      variant="outline"
      size={size}
      className={className}
      render={<Link href="/dashboard" />}
    >
      <LayoutDashboard className="h-4 w-4 sm:mr-1.5" />
      <span className="hidden sm:inline">{t("Dashboard", "Dashboard")}</span>
    </Button>
  );
};
