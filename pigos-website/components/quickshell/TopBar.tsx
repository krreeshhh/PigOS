"use client";

import React, { useEffect, useState } from "react";
import { ArchLogo, MaterialSymbol } from "./MaterialSymbol";

interface TopBarProps {
  activeWorkspace: number;
  onSelectWorkspace: (ws: number) => void;
  onToggleLauncher: () => void;
  onToggleSidebar: () => void;
  onToggleWallpaper: () => void;
  sidebarOpen: boolean;
  launcherOpen: boolean;
  wallpaperOpen: boolean;
}

export function TopBar({
  activeWorkspace,
  onSelectWorkspace,
  onToggleLauncher,
  onToggleSidebar,
  onToggleWallpaper,
  sidebarOpen,
  launcherOpen,
  wallpaperOpen,
}: TopBarProps) {
  const [now, setNow] = useState<string>("");

  useEffect(() => {
    const updateClock = () => {
      const d = new Date();
      const time = d.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
      const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      setNow(`${time} • ${weekday}, ${month}/${day}`);
    };
    updateClock();
    const id = setInterval(updateClock, 15000);
    return () => clearInterval(id);
  }, []);

  const workspaces = [1, 2, 3, 4, 5, 6, 7, 8];

  return (
    <header className="fixed top-0 left-0 right-0 z-40 select-none">
      {/* Main 40px Bar (Appearance.qml baseBarHeight: 40) */}
      <div
        className="relative flex h-[40px] w-full items-center justify-between px-3 backdrop-blur-xl transition-colors duration-300"
        style={{
          backgroundColor: "var(--qs-bar-bg)",
          borderBottom: "1px solid var(--qs-popup-border)",
        }}
      >
        {/* Left Zone: Launcher, Resource Counters, Media Pill */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onToggleLauncher}
            title="Open Site Launcher (/)"
            className="flex h-[28px] w-[28px] items-center justify-center rounded-full transition-colors cursor-pointer"
            style={{
              backgroundColor: launcherOpen ? "var(--qs-layer1-active)" : "transparent",
              color: launcherOpen ? "var(--md-primary)" : "var(--md-on-surface)",
            }}
          >
            <MaterialSymbol name="apps" size={18} />
          </button>

          {/* Compact Resource Pills matching desktop.png */}
          <div
            className="hidden lg:flex items-center gap-2.5 rounded-full px-2.5 h-[26px] text-[11px] font-medium"
            style={{
              backgroundColor: "var(--qs-layer1)",
              border: "1px solid var(--qs-layer1-border)",
              color: "var(--md-on-surface)",
            }}
          >
            <span className="flex items-center gap-1">
              <MaterialSymbol name="memory" size={13} style={{ color: "var(--md-primary)" }} />
              <span>26</span>
            </span>
            <span className="flex items-center gap-1">
              <MaterialSymbol name="thermostat" size={13} style={{ color: "var(--md-secondary)" }} />
              <span>42°</span>
            </span>
            <span className="flex items-center gap-1">
              <MaterialSymbol name="storage" size={13} style={{ color: "var(--md-on-surface-variant)" }} />
              <span>8G</span>
            </span>
          </div>

          {/* Media Pill */}
          <div
            className="hidden md:flex items-center gap-1.5 rounded-full px-2.5 h-[26px] text-[11px]"
            style={{
              backgroundColor: "var(--qs-layer1)",
              border: "1px solid var(--qs-layer1-border)",
              color: "var(--md-on-surface-variant)",
            }}
          >
            <MaterialSymbol name="music_note" size={13} style={{ color: "var(--md-primary)" }} />
            <span>No media</span>
          </div>
        </div>

        {/* Center Zone: Workspaces Pill + Clock/Utils/Battery Pill */}
        <div className="flex items-center gap-2">
          {/* Workspaces BarGroup */}
          <div
            className="flex items-center gap-1.5 rounded-full px-2 h-[28px]"
            style={{
              backgroundColor: "var(--qs-layer1)",
              border: "1px solid var(--qs-layer1-border)",
            }}
          >
            <button
              type="button"
              onClick={() => onSelectWorkspace(1)}
              className="flex h-[20px] w-[20px] items-center justify-center rounded-full transition-colors cursor-pointer"
              style={{
                backgroundColor:
                  activeWorkspace === 1 ? "var(--md-primary-container)" : "transparent",
                color: activeWorkspace === 1 ? "var(--md-primary)" : "var(--md-on-surface-variant)",
              }}
              title="Workspace 1"
            >
              <ArchLogo size={12} />
            </button>

            {workspaces.slice(1).map((ws) => {
              const isActive = activeWorkspace === ws;
              return (
                <button
                  key={ws}
                  type="button"
                  onClick={() => onSelectWorkspace(ws)}
                  title={`Workspace ${ws}`}
                  className="flex items-center justify-center rounded-full transition-all duration-200 cursor-pointer"
                  style={{
                    width: isActive ? "22px" : "10px",
                    height: isActive ? "16px" : "10px",
                    backgroundColor: isActive ? "var(--md-primary)" : "transparent",
                  }}
                >
                  <span
                    className="rounded-full transition-colors"
                    style={{
                      width: isActive ? "5px" : "4px",
                      height: isActive ? "5px" : "4px",
                      backgroundColor: isActive
                        ? "var(--md-on-primary)"
                        : "var(--md-on-surface-variant)",
                      opacity: isActive ? 1 : 0.45,
                    }}
                  />
                </button>
              );
            })}
          </div>

          {/* Clock + Util Buttons + Battery Pill */}
          <div
            className="flex items-center gap-2 rounded-full pl-3 pr-1.5 h-[28px] text-[12px] font-medium"
            style={{
              backgroundColor: "var(--qs-layer1)",
              border: "1px solid var(--qs-layer1-border)",
              color: "var(--md-on-surface)",
            }}
          >
            <button
              type="button"
              onClick={onToggleSidebar}
              className="cursor-pointer tracking-tight whitespace-nowrap hover:opacity-85 transition-opacity"
              title="Toggle Right Panel"
            >
              {now || "12:00 AM • Thu, 10/12"}
            </button>

            <div className="hidden sm:flex items-center gap-0.5 pl-1">
              <button
                type="button"
                onClick={onToggleWallpaper}
                title="Wallpaper & Material You Changer"
                className="flex h-[20px] w-[20px] items-center justify-center rounded-full transition-colors cursor-pointer"
                style={{
                  color: wallpaperOpen ? "var(--md-primary)" : "var(--md-on-surface-variant)",
                }}
              >
                <MaterialSymbol name="wallpaper" size={14} />
              </button>
              <button
                type="button"
                onClick={onToggleWallpaper}
                title="Material You Theme"
                className="flex h-[20px] w-[20px] items-center justify-center rounded-full transition-colors cursor-pointer"
                style={{
                  color: wallpaperOpen ? "var(--md-primary)" : "var(--md-on-surface-variant)",
                }}
              >
                <MaterialSymbol name="palette" size={14} />
              </button>
            </div>

            {/* Battery 100 Pill matching desktop.png */}
            <span
              className="hidden sm:inline-flex items-center justify-center rounded-full px-2 h-[18px] text-[10px] font-bold"
              style={{
                backgroundColor: "var(--md-on-surface)",
                color: "var(--md-on-primary)",
              }}
            >
              100
            </span>
          </div>
        </div>

        {/* Right Zone: System Status Cluster */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleSidebar}
            title="Toggle Right Sidebar"
            className="flex items-center gap-2 rounded-full px-2.5 h-[28px] transition-colors cursor-pointer"
            style={{
              backgroundColor: sidebarOpen ? "var(--qs-layer1-active)" : "var(--qs-layer1)",
              border: "1px solid var(--qs-layer1-border)",
              color: "var(--md-on-surface)",
            }}
          >
            <MaterialSymbol
              name="power_settings_new"
              size={14}
              style={{ color: "var(--md-on-surface-variant)" }}
            />
            <ArchLogo size={12} className="opacity-90" />
            <MaterialSymbol name="wifi" size={14} style={{ color: "var(--md-primary)" }} />
            <MaterialSymbol
              name="bluetooth"
              size={14}
              style={{ color: "var(--md-secondary)" }}
            />
          </button>
        </div>
      </div>

      {/* Left & Right 12px Outward Curved Corner Fillets (Bar.qml RoundCorner) */}
      <svg
        width="12"
        height="12"
        viewBox="0 0 12 12"
        className="pointer-events-none absolute left-0 top-[40px]"
        aria-hidden="true"
      >
        <path d="M0,0 L12,0 A12,12 0 0,0 0,12 Z" fill="var(--qs-bar-bg)" />
        <path
          d="M12,0 A12,12 0 0,0 0,12"
          fill="none"
          stroke="var(--qs-popup-border)"
          strokeWidth="1"
        />
      </svg>

      <svg
        width="12"
        height="12"
        viewBox="0 0 12 12"
        className="pointer-events-none absolute right-0 top-[40px]"
        aria-hidden="true"
      >
        <path d="M12,0 L0,0 A12,12 0 0,1 12,12 Z" fill="var(--qs-bar-bg)" />
        <path
          d="M0,0 A12,12 0 0,1 12,12"
          fill="none"
          stroke="var(--qs-popup-border)"
          strokeWidth="1"
        />
      </svg>
    </header>
  );
}
