import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CompanyAvatarProps {
  name: string;
  logoUrl?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  showRing?: boolean;
}

const sizeMap = {
  sm: "h-6 w-6 text-[10px]",
  md: "h-9 w-9 text-xs",
  lg: "h-10 w-10 text-sm",
  xl: "h-16 w-16 text-lg",
};

export function CompanyAvatar({
  name,
  logoUrl,
  size = "md",
  showRing = false,
}: CompanyAvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase();

  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={name}
        className={cn(
          "rounded-full object-cover",
          sizeMap[size],
          showRing && "ring-2 ring-entity-companies/20",
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-linear-to-br from-entity-companies/15 to-entity-companies/5 font-semibold text-entity-companies",
        sizeMap[size],
        showRing && "ring-2 ring-entity-companies/20",
      )}
    >
      {initial ? initial : <Building2 size={size === "xl" ? 24 : size === "lg" ? 18 : 14} />}
    </div>
  );
}
