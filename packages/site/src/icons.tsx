import type { ReactNode, SVGProps } from "react";
import type { Icon as TablerIcon } from "@tabler/icons-react";
import type { LucideIcon } from "lucide-react";

/** What both icon sets accept: SVG attributes plus a `size`. */
export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref" | "stroke"> & {
  size?: number | string;
  stroke?: number | string;
};

/** A Tabler icon — the default set — or one of the few Lucide icons kept by choice. */
export type IconComponent = TablerIcon | LucideIcon;

/**
 * An icon drawn with the brand's "pen" line (stroke 1.75, never an emoji). Tabler by default;
 * the Lucide icons kept on purpose go through here too — both sets read `strokeWidth`.
 */
export function Icon({ icon: I, ...props }: { icon: IconComponent } & IconProps) {
  const Drawn = I as (p: IconProps) => ReactNode;
  return <Drawn strokeWidth={1.75} aria-hidden {...props} />;
}
