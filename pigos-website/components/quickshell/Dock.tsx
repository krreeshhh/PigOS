"use client";

import React from "react";
import { ArchLogo, MaterialSymbol } from "./MaterialSymbol";

interface DockProps {
  sidebarOpen: boolean;
  launcherOpen: boolean;
  wallpaperOpen: boolean;
  onToggleSidebar: () => void;
  onToggleLauncher: () => void;
  onToggleWallpaper: () => void;
  onCopyInstall: () => void;
  copied: boolean;
}

export function Dock({
  sidebarOpen,
  launcherOpen,
  wallpaperOpen,
  onToggleSidebar,
  onToggleLauncher,
  onToggleWallpaper,
  onCopyInstall,
  copied,
}: DockProps) {
  return (
    <nav
      aria-label="Quickshell Dock"
      className="fixed bottom-3 left-1/2 z-30 -translate-x-1/2"
    >
      <div
        className="flex h-[46px] items-center gap-1.5 rounded-[14px] px-2.5 backdrop-blur-2xl transition-colors"
        style={{
          backgroundColor: "var(--qs-layer0)",
          border: "1px solid var(--qs-layer0-border)",
          boxShadow: "0 12px 36px rgba(0, 0, 0, 0.55)",
        }}
      >
        {/* Pin / Quick Copy Install */}
        <button
          type="button"
          onClick={onCopyInstall}
          title="Copy curl install command"
          className="flex h-[32px] w-[32px] items-center justify-center rounded-[10px] transition-colors hover:bg-white/10 cursor-pointer"
          style={{
            color: copied ? "var(--md-primary)" : "var(--md-on-surface-variant)",
          }}
        >
          <MaterialSymbol name={copied ? "check" : "push_pin"} size={17} />
        </button>

        <div className="h-5 w-px bg-white/10 mx-0.5" />

        {/* Arch / Right Sidebar Toggle with active indicator matching desktop.png */}
        <button
          type="button"
          onClick={onToggleSidebar}
          title="Toggle Right Panel"
          className="relative flex h-[34px] w-[36px] items-center justify-center rounded-[10px] transition-colors cursor-pointer"
          style={{
            backgroundColor: sidebarOpen ? "var(--qs-layer2)" : "var(--qs-layer1)",
            color: sidebarOpen ? "var(--md-primary)" : "var(--md-on-surface)",
          }}
        >
          <ArchLogo size={17} />
          <span
            className="absolute bottom-[3px] h-[2.5px] rounded-full transition-all"
            style={{
              width: sidebarOpen ? "14px" : "8px",
              backgroundColor: sidebarOpen
                ? "var(--md-primary)"
                : "var(--md-on-surface-variant)",
            }}
          />
        </button>

        {/* 9-dots App Launcher (Site Redirection) */}
        <button
          type="button"
          onClick={onToggleLauncher}
          title="Site Launcher (/)"
          className="relative flex h-[34px] w-[34px] items-center justify-center rounded-[10px] transition-colors hover:bg-white/10 cursor-pointer"
          style={{
            backgroundColor: launcherOpen ? "var(--md-primary-container)" : "transparent",
            color: launcherOpen ? "var(--md-primary)" : "var(--md-on-surface)",
          }}
        >
          <MaterialSymbol name="apps" size={19} />
        </button>

        {/* Wallpaper & Material You Changer */}
        <button
          type="button"
          onClick={onToggleWallpaper}
          title="Wallpaper & Material You Changer"
          className="relative flex h-[34px] w-[34px] items-center justify-center rounded-[10px] transition-colors hover:bg-white/10 cursor-pointer"
          style={{
            backgroundColor: wallpaperOpen ? "var(--md-primary-container)" : "transparent",
            color: wallpaperOpen ? "var(--md-primary)" : "var(--md-on-surface)",
          }}
        >
          <MaterialSymbol name="palette" size={18} />
        </button>
      </div>
    </nav>
  );
}
