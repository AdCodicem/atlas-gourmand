import type { LucideIcon, LucideProps } from "lucide-react";

/** Icône Lucide au trait « stylo » de la marque (stroke 1.75, jamais d'emoji). */
export function Icon({ icon: I, ...props }: { icon: LucideIcon } & LucideProps) {
  return <I strokeWidth={1.75} aria-hidden {...props} />;
}
