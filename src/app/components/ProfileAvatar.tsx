
"use client";

import { authClient } from "@/lib/auth-client";

type ProfileAvatarProps = {
  size?: number;
  className?: string;
};

export default function ProfileAvatar({
  size = 40,
  className = "",
}: ProfileAvatarProps) {
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const image = user?.image;
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <div
      style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-soft font-serif font-bold text-charcoal ${className}`}
    >
      {image ? (
        <img
          src={image}
          alt={`${user?.name || "User"} profile`}
          className="h-full w-full object-cover"
        />
      ) : (
        <span>{isPending ? "…" : initial}</span>
      )}
    </div>
  );
}
