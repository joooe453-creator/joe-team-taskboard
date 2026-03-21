"use client";

export default function CategoryIcon({
  icon,
  size = 24,
  className = "",
}: {
  icon: string;
  size?: number;
  className?: string;
}) {
  // If icon starts with "/" it's an image path
  if (icon.startsWith("/")) {
    return (
      <img
        src={icon}
        alt=""
        width={size}
        height={size}
        className={`inline-block rounded-md object-contain ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  // Otherwise it's an emoji
  return (
    <span className={className} style={{ fontSize: size * 0.85 }}>
      {icon}
    </span>
  );
}
