import { BedDouble, Briefcase, Flower2, LayoutGrid, Waves, type LucideProps } from "lucide-react";
import type { OfferKind } from "@roomi/shared";

export function KindIcon({ kind, ...props }: { kind: OfferKind | "all" } & LucideProps) {
  switch (kind) {
    case "dayroom":
      return <BedDouble {...props} />;
    case "pool":
      return <Waves {...props} />;
    case "spa":
      return <Flower2 {...props} />;
    case "workspace":
      return <Briefcase {...props} />;
    default:
      return <LayoutGrid {...props} />;
  }
}
