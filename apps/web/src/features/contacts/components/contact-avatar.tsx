import { cn } from "@/lib/utils";

interface ContactAvatarProps {
  firstName: string;
  lastName?: string | null;
  avatarUrl?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  showRing?: boolean;
}

const sizeMap = {
  sm: "h-6 w-6 text-[10px]",
  md: "h-9 w-9 text-xs",
  lg: "h-10 w-10 text-sm",
  xl: "h-16 w-16 text-lg",
};

export function ContactAvatar({
  firstName,
  lastName,
  avatarUrl,
  size = "md",
  showRing = false,
}: ContactAvatarProps) {
  const initials = `${firstName.charAt(0)}${lastName?.charAt(0) ?? ""}`.toUpperCase();

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={`${firstName} ${lastName ?? ""}`}
        className={cn(
          "rounded-full object-cover",
          sizeMap[size],
          showRing && "ring-2 ring-entity-contacts/20",
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-linear-to-br from-entity-contacts/15 to-entity-contacts/5 font-semibold text-entity-contacts",
        sizeMap[size],
        showRing && "ring-2 ring-entity-contacts/20",
      )}
    >
      {initials}
    </div>
  );
}
