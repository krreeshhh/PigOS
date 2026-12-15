"use client";

import React from "react";

interface MaterialSymbolProps {
  name: string;
  size?: number;
  filled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export function MaterialSymbol({
  name,
  size = 18,
  filled = false,
  className = "",
  style,
}: MaterialSymbolProps) {
  return (
    <span
      className={`material-symbol ${filled ? "filled" : ""} ${className}`}
      style={{ fontSize: `${size}px`, ...style }}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}

export function ArchLogo({ size = 15, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 1.5c-.97 2.38-1.56 3.94-2.64 6.26.66.7 1.48 1.52 2.8 2.44-1.42-.58-2.38-1.17-3.1-1.78-1.38 2.88-3.54 6.99-7.92 14.87 3.44-1.99 6.11-3.22 8.6-3.68-.11-.46-.17-.96-.16-1.48l.01-.11c.05-2.06 1.12-3.65 2.4-3.54 1.27.11 2.26 1.87 2.21 3.94-.01.4-.06.78-.15 1.14 2.46.48 5.1 1.71 8.49 3.66-.67-1.23-1.27-2.34-1.84-3.39-.9-.7-1.84-1.61-3.76-2.59 1.32.34 2.26.74 3 1.18C15.98 8.32 15.27 6.37 12 1.5z" />
    </svg>
  );
}
