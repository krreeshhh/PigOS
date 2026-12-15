"use client";

import { useState } from "react";
import MaterialIcon from "@/components/MaterialIcon";
import { cn } from "@/lib/cn";
import { INSTALL_URL } from "@/lib/site";
import { useNow } from "./hooks";

type TopBarProps = {
  panelOpen: boolean;
  onOpenLauncher: () => void;
  onTogglePanel: () => void;
  onNotify: (message: string) => void;
};

function BarIconButton({
  icon,
  label,
  onClick,
  href,
}: {
  icon: string;
  label: string;
  onClick?: () => void;
  href?: string;
}) {
  const className =
    "icon-btn size-7 text-white/70 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-pig-primary/60";

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        title={label}
        className={className}
      >
        <MaterialIcon name={icon} size={18} />
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={className}
    >
      <MaterialIcon name={icon} size={18} />
    </button>
  );
}

export default function TopBar({
  panelOpen,
  onOpenLauncher,
  onTogglePanel,
  onNotify,
}: TopBarProps) {
  const now = useNow();
  const [workspace, setWorkspace] = useState(2);
  const [micMuted, setMicMuted] = useState(false);

  const time = now
    ? now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    : "--:--";
  const date = now
    ? now.toLocaleDateString("en-US", {
        weekday: "short",
        month: "2-digit",
        day: "2-digit",
      })
    : "···";

  return (
    <header className="fixed inset-x-0 top-0 z-[65] h-11">
      <div className="absolute inset-x-0 top-0 h-9 border-b border-white/[0.05] bg-[rgba(19,15,18,0.45)] backdrop-blur-2xl" />
      <div className="relative mx-auto flex h-9 max-w-[1920px] items-center gap-2 px-3">
        {/* Left: launcher + identity */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenLauncher}
            aria-label="Open app launcher"
            title="Applications · Super + Space"
            className="icon-btn size-7 text-white/80 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-pig-primary/60"
          >
            <MaterialIcon name="apps" size={19} />
          </button>
          <span className="hidden min-w-0 items-center gap-1.5 text-[10px] tracking-wide text-white/35 md:flex">
            <span className="size-1.5 shrink-0 rounded-full bg-pig-primary/80 shadow-[0_0_8px_rgba(225,131,194,0.7)]" />
            PigOS
          </span>
        </div>

        {/* Centre: resources · media · workspaces · clock */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Resources pill */}
          <button
            type="button"
            onClick={onTogglePanel}
            title="Memory · swap · CPU — open quick settings"
            className="hidden h-[30px] items-center gap-2.5 rounded-full border border-[var(--layer-border)] bg-[var(--layer-1)] px-3 text-[10px] text-white/70 backdrop-blur-xl transition hover:bg-white/[0.07] hover:text-white/90 lg:flex"
          >
            <span className="flex items-center gap-1">
              <MaterialIcon name="memory" size={15} />
              26
            </span>
            <span className="flex items-center gap-1">
              <MaterialIcon name="swap_horiz" size={15} />
              0
            </span>
            <span className="flex items-center gap-1">
              <MaterialIcon name="planner_review" size={15} />
              8
            </span>
          </button>

          {/* Media pill */}
          <button
            type="button"
            onClick={onTogglePanel}
            title="No media playing"
            className="hidden h-[30px] max-w-[150px] items-center gap-2 rounded-full border border-[var(--layer-border)] bg-[var(--layer-1)] px-3 text-[10.5px] text-white/55 backdrop-blur-xl transition hover:bg-white/[0.07] hover:text-white/80 xl:flex"
          >
            <MaterialIcon name="music_note" size={15} />
            <span className="truncate">No media</span>
          </button>

          {/* Workspaces */}
          <div
            role="tablist"
            aria-label="Workspaces"
            className="hidden h-[30px] items-center gap-1.5 rounded-full border border-[var(--layer-border)] bg-[var(--layer-1)] px-3 backdrop-blur-xl sm:flex"
          >
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={workspace === index}
                aria-label={`Workspace ${index + 1}`}
                title={`Workspace ${index + 1}`}
                onClick={() => setWorkspace(index)}
                className={cn(
                  "h-[7px] rounded-full transition-all duration-200",
                  workspace === index
                    ? "w-6 bg-pig-primary"
                    : "w-[7px] bg-white/35 hover:bg-white/70",
                )}
              />
            ))}
          </div>

          {/* Clock group */}
          <div className="flex h-[30px] items-center gap-2 rounded-full border border-[var(--layer-border)] bg-[var(--layer-1)] px-2.5 backdrop-blur-xl sm:px-3">
            <button
              type="button"
              onClick={onTogglePanel}
              aria-label="Open quick settings"
              title="Quick settings · Super + N"
              className="flex items-baseline gap-1.5 rounded-full transition hover:opacity-90"
            >
              <span className="min-w-[52px] text-left font-mono text-[11.5px] tabular-nums tracking-tight text-white/90">
                {time}
              </span>
              <span className="hidden text-[9px] text-white/30 md:inline">•</span>
              <span className="hidden text-[10px] tabular-nums text-white/55 md:inline">
                {date}
              </span>
            </button>

            <span className="hidden h-4 w-px bg-white/10 xl:block" />

            <div className="hidden items-center gap-0.5 xl:flex">
              <BarIconButton
                icon="screenshot_region"
                label="Screenshot tools"
                onClick={() =>
                  onNotify("Screenshots are handled by the PigOS shell")
                }
              />
              <BarIconButton
                icon={micMuted ? "mic_off" : "mic"}
                label={micMuted ? "Unmute microphone" : "Mute microphone"}
                onClick={() => setMicMuted((value) => !value)}
              />
            </div>

            <div
              title="Battery 100%"
              className="relative hidden h-[18px] w-9 shrink-0 overflow-hidden rounded-full bg-white/10 sm:block"
            >
              <span className="absolute inset-y-0 left-0 w-full bg-pig-secondary" />
              <span className="absolute inset-0 grid place-items-center text-[8.5px] font-semibold text-[#1a1017]">
                100
              </span>
            </div>
          </div>
        </div>

        {/* Right: tray + indicators */}
        <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
          <div className="hidden items-center gap-0.5 xl:flex">
            <BarIconButton
              icon="cloud_download"
              label="Updates"
              onClick={() => onNotify("No updates — you are on the latest build")}
            />
            <BarIconButton icon="terminal" label="Install script" href={INSTALL_URL} />
            <BarIconButton icon="wifi" label="Quick settings" onClick={onTogglePanel} />
            <BarIconButton
              icon="volume_up"
              label="Quick settings"
              onClick={onTogglePanel}
            />
          </div>

          <button
            type="button"
            onClick={onTogglePanel}
            aria-expanded={panelOpen}
            aria-label="Toggle quick settings"
            title="Quick settings · Super + N"
            className={cn(
              "flex h-[30px] items-center gap-2 rounded-full px-2.5 transition focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-pig-primary/60",
              panelOpen
                ? "bg-[var(--secondary-container)] text-[var(--on-secondary-container)]"
                : "text-white/70 hover:bg-white/[0.07] hover:text-white",
            )}
          >
            <MaterialIcon name="wifi" size={16} />
            <MaterialIcon name="bluetooth" size={16} />
            <MaterialIcon
              name={micMuted ? "volume_off" : "volume_up"}
              size={16}
            />
            <span className="relative flex items-center">
              <MaterialIcon name="notifications" size={16} />
              <span className="absolute -right-1.5 -top-1.5 grid size-3.5 place-items-center rounded-full bg-pig-primary text-[7.5px] font-bold text-[#1a1017]">
                2
              </span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
