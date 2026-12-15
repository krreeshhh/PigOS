"use client";

import React, { useEffect, useState } from "react";
import { ArchLogo, MaterialSymbol } from "./MaterialSymbol";
import { MaterialYouPalette } from "@/lib/material-you";

interface RightPanelProps {
  open: boolean;
  onClose: () => void;
  brightness: number;
  onBrightnessChange: (val: number) => void;
  blurLevel: number;
  onBlurLevelChange: (val: number) => void;
  palette: MaterialYouPalette;
  wallpaperName: string;
  onOpenWallpaper: () => void;
  onOpenLauncher: () => void;
  onResetTheme: () => void;
}

interface NotificationItem {
  id: string;
  app: string;
  icon: string;
  time: string;
  title: string;
  body: string;
  actionLabel?: string;
  actionType?: "copy-install" | "open-wallpaper" | "open-launcher";
}

export function RightPanel({
  open,
  onClose,
  brightness,
  onBrightnessChange,
  blurLevel,
  onBlurLevelChange,
  palette,
  wallpaperName,
  onOpenWallpaper,
  onOpenLauncher,
  onResetTheme,
}: RightPanelProps) {
  const [uptimeSeconds, setUptimeSeconds] = useState(0);
  const [wifiOn, setWifiOn] = useState(true);
  const [btOn, setBtOn] = useState(true);
  const [caffeineOn, setCaffeineOn] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [soundOn, setSoundOn] = useState(true);
  const [perfOn, setPerfOn] = useState(false);
  const [dndOn, setDndOn] = useState(true);
  const [dnsOn, setDnsOn] = useState(true);
  const [copied, setCopied] = useState(false);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setUptimeSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const formatUptime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    if (mins < 1) return `${sec}s`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 1) return `${mins}m`;
    return `${hrs}h ${mins % 60}m`;
  };

  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText(
        "curl -fsSL https://pigos.go-live.me/install | bash"
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const notifications: NotificationItem[] = cleared
    ? []
    : [
        {
          id: "install",
          app: "PigOS Installer",
          icon: "terminal",
          time: "now",
          title: "One-line Arch Linux bootstrap",
          body: "curl -fsSL https://pigos.go-live.me/install | bash",
          actionLabel: copied ? "Copied" : "Copy",
          actionType: "copy-install",
        },
        {
          id: "matugen",
          app: "Material You",
          icon: "palette",
          time: "1m",
          title: `${palette.name} (${palette.primary})`,
          body: `Wallpaper: ${wallpaperName}`,
          actionLabel: "Change",
          actionType: "open-wallpaper",
        },
        {
          id: "launcher",
          app: "Quickshell",
          icon: "apps",
          time: "2m",
          title: "Site Redirection Launcher",
          body: "Press / or click Apps for PigOS links & docs.",
          actionLabel: "Open",
          actionType: "open-launcher",
        },
      ];

  if (!open) return null;

  return (
    <aside
      aria-label="Quickshell Right Sidebar"
      className="fixed top-[45px] bottom-[5px] right-[5px] z-30 flex flex-col gap-[10px] p-[10px] w-[460px] max-w-[calc(100vw-10px)] rounded-[16px] backdrop-blur-2xl transition-all duration-200"
      style={{
        backgroundColor: "var(--qs-layer0)",
        border: "1px solid var(--qs-layer0-border)",
        boxShadow: "0 20px 50px rgba(0, 0, 0, 0.5)",
      }}
    >
      {/* 1. SystemButtonRow (40px height) */}
      <div className="flex h-[40px] items-center justify-between gap-2 shrink-0">
        <div
          className="flex h-full items-center gap-2 rounded-full px-3 text-[12px] font-medium"
          style={{
            backgroundColor: "var(--qs-layer1)",
            border: "1px solid var(--qs-layer1-border)",
            color: "var(--md-on-surface)",
          }}
        >
          <ArchLogo size={14} />
          <span>Up {formatUptime(uptimeSeconds)}</span>
        </div>

        <div
          className="flex h-full items-center gap-0.5 rounded-full p-1"
          style={{
            backgroundColor: "var(--qs-layer1)",
            border: "1px solid var(--qs-layer1-border)",
          }}
        >
          <button
            type="button"
            onClick={onOpenWallpaper}
            title="Wallpaper & Material You Changer"
            className="flex h-[32px] w-[32px] items-center justify-center rounded-full transition-colors cursor-pointer hover:bg-white/10"
            style={{ color: "var(--md-on-surface)" }}
          >
            <MaterialSymbol name="edit" size={18} />
          </button>
          <button
            type="button"
            onClick={onResetTheme}
            title="Reset Material You to Default"
            className="flex h-[32px] w-[32px] items-center justify-center rounded-full transition-colors cursor-pointer hover:bg-white/10"
            style={{ color: "var(--md-on-surface)" }}
          >
            <MaterialSymbol name="restart_alt" size={18} />
          </button>
          <button
            type="button"
            onClick={onOpenLauncher}
            title="Open Site Launcher"
            className="flex h-[32px] w-[32px] items-center justify-center rounded-full transition-colors cursor-pointer hover:bg-white/10"
            style={{ color: "var(--md-on-surface)" }}
          >
            <MaterialSymbol name="settings" size={18} />
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Close Panel"
            className="flex h-[32px] w-[32px] items-center justify-center rounded-full transition-colors cursor-pointer hover:bg-white/10"
            style={{ color: "var(--md-on-surface)" }}
          >
            <MaterialSymbol name="power_settings_new" size={18} />
          </button>
        </div>
      </div>

      {/* 2. QuickSliders (Material You thick pill bars matching sidebar.png) */}
      <div className="flex flex-col gap-2 shrink-0">
        <SliderBar
          icon="light_mode"
          value={brightness}
          min={35}
          max={100}
          onChange={onBrightnessChange}
          label="Wallpaper Brightness"
        />
        <SliderBar
          icon={soundOn ? "volume_up" : "volume_off"}
          value={blurLevel}
          min={0}
          max={100}
          onChange={onBlurLevelChange}
          label="Desktop Vignette & Blur"
        />
      </div>

      {/* 3. QuickToggleGrid matching sidebar.png */}
      <div className="flex flex-col gap-2 shrink-0">
        {/* Top Row: Internet pill + Bluetooth pill + Caffeine button */}
        <div className="grid grid-cols-[1fr_1fr_auto] gap-1.5">
          <button
            type="button"
            onClick={() => setWifiOn((v) => !v)}
            className="flex h-[44px] items-center gap-2.5 rounded-full px-3 text-left transition-all cursor-pointer min-w-0"
            style={{
              backgroundColor: "var(--qs-layer1)",
              border: "1px solid var(--qs-layer1-border)",
            }}
          >
            <span
              className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full transition-colors"
              style={{
                backgroundColor: wifiOn ? "var(--md-primary)" : "var(--qs-layer2)",
                color: wifiOn ? "var(--md-on-primary)" : "var(--md-on-surface-variant)",
              }}
            >
              <MaterialSymbol name={wifiOn ? "wifi" : "wifi_off"} size={16} />
            </span>
            <div className="min-w-0">
              <div className="text-[12px] font-semibold leading-tight truncate">
                Internet
              </div>
              <div
                className="text-[10px] leading-tight truncate"
                style={{ color: "var(--md-on-surface-variant)" }}
              >
                {wifiOn ? "pigos.go-live.me" : "Disconnected"}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setBtOn((v) => !v)}
            className="flex h-[44px] items-center gap-2.5 rounded-full px-3 text-left transition-all cursor-pointer min-w-0"
            style={{
              backgroundColor: "var(--qs-layer1)",
              border: "1px solid var(--qs-layer1-border)",
            }}
          >
            <span
              className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full transition-colors"
              style={{
                backgroundColor: btOn ? "var(--md-primary)" : "var(--qs-layer2)",
                color: btOn ? "var(--md-on-primary)" : "var(--md-on-surface-variant)",
              }}
            >
              <MaterialSymbol
                name={btOn ? "bluetooth_connected" : "bluetooth_disabled"}
                size={16}
              />
            </span>
            <div className="min-w-0">
              <div className="text-[12px] font-semibold leading-tight truncate">
                Bluetooth
              </div>
              <div
                className="text-[10px] leading-tight truncate"
                style={{ color: "var(--md-on-surface-variant)" }}
              >
                {btOn ? "Arch Wayland" : "Off"}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setCaffeineOn((v) => !v)}
            title="Caffeine / Idle Inhibitor"
            className="flex h-[44px] w-[44px] items-center justify-center rounded-full transition-colors cursor-pointer"
            style={{
              backgroundColor: caffeineOn ? "var(--md-primary)" : "var(--qs-layer1)",
              border: "1px solid var(--qs-layer1-border)",
              color: caffeineOn ? "var(--md-on-primary)" : "var(--md-on-surface)",
            }}
          >
            <MaterialSymbol name="coffee" size={18} />
          </button>
        </div>

        {/* Bottom Row: 5 Pill Toggles matching sidebar.png */}
        <div className="grid grid-cols-5 gap-1.5">
          {[
            {
              icon: micOn ? "mic" : "mic_off",
              active: micOn,
              toggle: () => setMicOn((v) => !v),
              label: "Microphone",
            },
            {
              icon: soundOn ? "volume_up" : "volume_off",
              active: soundOn,
              toggle: () => setSoundOn((v) => !v),
              label: "Audio",
            },
            {
              icon: "local_fire_department",
              active: perfOn,
              toggle: () => setPerfOn((v) => !v),
              label: "Performance Mode",
            },
            {
              icon: dndOn ? "notifications_active" : "notifications_off",
              active: dndOn,
              toggle: () => setDndOn((v) => !v),
              label: "Notifications",
            },
            {
              icon: "cloud_lock",
              active: dnsOn,
              toggle: () => setDnsOn((v) => !v),
              label: "Cloudflare 1.1.1.1",
            },
          ].map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={item.toggle}
              title={item.label}
              className="flex h-[38px] items-center justify-center rounded-full transition-all cursor-pointer"
              style={{
                backgroundColor: item.active ? "var(--md-primary)" : "var(--qs-layer2)",
                color: item.active ? "var(--md-on-primary)" : "var(--md-on-surface-variant)",
                border: item.active
                  ? "1px solid transparent"
                  : "1px solid var(--qs-layer1-border)",
              }}
            >
              <MaterialSymbol name={item.icon} size={18} filled={item.active} />
            </button>
          ))}
        </div>
      </div>

      {/* 4. CenterArea: Minimal Notification List */}
      <div
        className="flex-1 min-h-0 overflow-y-auto qs-scroll rounded-[12px] p-2 flex flex-col gap-2"
        style={{
          backgroundColor: "var(--qs-layer1)",
          border: "1px solid var(--qs-layer1-border)",
        }}
      >
        {notifications.length === 0 ? (
          <div
            className="flex flex-1 flex-col items-center justify-center gap-2 text-center py-8"
            style={{ color: "var(--md-on-surface-variant)" }}
          >
            <MaterialSymbol name="notifications_paused" size={28} />
            <span className="text-[12px]">No notifications</span>
            <button
              type="button"
              onClick={() => setCleared(false)}
              className="text-[11px] underline cursor-pointer"
              style={{ color: "var(--md-primary)" }}
            >
              Restore
            </button>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className="flex items-start gap-2.5 rounded-[10px] p-2.5 transition-colors"
              style={{
                backgroundColor: "var(--qs-layer2)",
                border: "1px solid var(--qs-layer1-border)",
              }}
            >
              <div
                className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full mt-0.5"
                style={{
                  backgroundColor: "var(--md-primary-container)",
                  color: "var(--md-primary)",
                }}
              >
                <MaterialSymbol name={n.icon} size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span style={{ color: "var(--md-on-surface-variant)" }}>{n.app}</span>
                  <span style={{ color: "var(--md-on-surface-variant)" }}>{n.time}</span>
                </div>
                <div className="text-[12px] font-semibold truncate mt-0.5">{n.title}</div>
                <div
                  className="text-[11px] truncate mt-0.5"
                  style={{ color: "var(--md-on-surface-variant)" }}
                >
                  {n.body}
                </div>
              </div>
              {n.actionLabel && (
                <button
                  type="button"
                  onClick={() => {
                    if (n.actionType === "copy-install") handleCopyInstall();
                    if (n.actionType === "open-wallpaper") onOpenWallpaper();
                    if (n.actionType === "open-launcher") onOpenLauncher();
                  }}
                  className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-opacity hover:opacity-90 cursor-pointer self-center"
                  style={{
                    backgroundColor: "var(--md-primary)",
                    color: "var(--md-on-primary)",
                  }}
                >
                  {n.actionLabel}
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* 5. BottomWidgetGroup matching sidebar.png */}
      <div className="flex h-[36px] items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setDndOn((v) => !v)}
          className="flex h-[36px] w-[36px] items-center justify-center rounded-full transition-colors cursor-pointer"
          style={{
            backgroundColor: "var(--qs-layer1)",
            border: "1px solid var(--qs-layer1-border)",
            color: "var(--md-on-surface)",
          }}
          title="Toggle Silent"
        >
          <MaterialSymbol
            name={dndOn ? "notifications" : "notifications_off"}
            size={17}
          />
        </button>

        <div
          className="flex flex-1 h-[36px] items-center justify-center rounded-full text-[12px] font-medium"
          style={{
            backgroundColor: "var(--qs-layer1)",
            border: "1px solid var(--qs-layer1-border)",
            color: "var(--md-on-surface)",
          }}
        >
          {notifications.length} notifications
        </div>

        <button
          type="button"
          onClick={() => setCleared(true)}
          className="flex h-[36px] w-[36px] items-center justify-center rounded-full transition-colors cursor-pointer"
          style={{
            backgroundColor: "var(--qs-layer1)",
            border: "1px solid var(--qs-layer1-border)",
            color: "var(--md-on-surface)",
          }}
          title="Clear notifications"
        >
          <MaterialSymbol name="delete_sweep" size={17} />
        </button>
      </div>
    </aside>
  );
}

function SliderBar({
  icon,
  value,
  min,
  max,
  onChange,
  label,
}: {
  icon: string;
  value: number;
  min: number;
  max: number;
  onChange: (val: number) => void;
  label: string;
}) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <div
      className="relative flex h-[28px] w-full items-center rounded-full overflow-hidden"
      style={{
        backgroundColor: "var(--qs-layer2)",
        border: "1px solid var(--qs-layer1-border)",
      }}
      title={`${label}: ${Math.round(pct)}%`}
    >
      {/* Filled Primary Bar */}
      <div
        className="h-full rounded-l-full transition-[width] duration-75"
        style={{
          width: `calc(${pct}% - 6px)`,
          minWidth: pct > 2 ? "10px" : "0px",
          backgroundColor: "var(--md-primary)",
        }}
      />
      {/* Vertical Pill Handle matching sidebar.png */}
      <div
        className="mx-[3px] h-[22px] w-[4px] shrink-0 rounded-full"
        style={{ backgroundColor: "var(--md-on-surface)" }}
      />
      {/* Icon on right */}
      <div
        className="pointer-events-none absolute right-2.5 flex items-center"
        style={{ color: "var(--md-on-surface-variant)" }}
      >
        <MaterialSymbol name={icon} size={15} />
      </div>
      {/* Interactive Range Input */}
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );
}
