import type { LucideIcon, LucideProps } from "lucide-react";

/** Lucide icon drawn with the brand's "pen" line (stroke 1.75, never an emoji). */
export function Icon({ icon: I, ...props }: { icon: LucideIcon } & LucideProps) {
  return <I strokeWidth={1.75} aria-hidden {...props} />;
}
