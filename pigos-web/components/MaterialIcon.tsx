import type { CSSProperties } from "react";

type MaterialIconProps = {
  name: string;
  size?: number;
  fill?: boolean;
  weight?: number;
  className?: string;
  style?: CSSProperties;
};

export default function MaterialIcon({
  name,
  size = 20,
  fill = false,
  weight = 400,
  className = "",
  style,
}: MaterialIconProps) {
  return (
    <span
      aria-hidden="true"
      className={`msym ${className}`}
      style={{
        fontSize: `${size}px`,
        fontVariationSettings: `'FILL' ${fill ? 1 : 0}, 'wght' ${weight}, 'GRAD' 0, 'opsz' ${Math.min(
          48,
          Math.max(20, Math.round(size)),
        )}`,
        ...style,
      }}
    >
      {name}
    </span>
  );
}
