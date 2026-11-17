import type { ReactNode } from "react";

/**
 * Shared header for every builder step: gradient accent bar, bold title,
 * muted description. Keeps the eight steps visually consistent without
 * repeating the markup in each file.
 */
export const StepHeader = ({
  title,
  description,
}: {
  title: string;
  description: ReactNode;
}) => (
  <div className="space-y-2.5">
    <span
      aria-hidden
      className="block h-1 w-12 rounded-full bg-gradient-to-r from-rose-500 to-pink-500"
    />
    <div>
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  </div>
);
