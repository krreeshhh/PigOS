"use client";

import { useState, type CSSProperties } from "react";
import MaterialIcon from "@/components/MaterialIcon";
import { cn } from "@/lib/cn";
import { INSTALL_COMMAND, REPO_URL } from "@/lib/site";
import { formatUptime, useUptime } from "./hooks";

type RightPanelProps = {
  open: boolean;
  onClose: () => void;
  brightness: number;
  onBrightnessChange: (value: number) => void;
  onCopyInstall: () => void;
  onNotify: (message: string) => void;
};

type NotificationItem = {
  id: string;
  app: string;
  icon: string;
  time: string;
  title: string;
  body: string;
  kind: "copy" | "link" | "info";
  href?: string;
};

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "installer",
    app: "PigOS Installer",
    icon: "rocket_launch",
    time: "now",
    title: "One-line install is live",
    body: INSTALL_COMMAND,
    kind: "copy",
  },
  {
    id: "repo",
    app: "GitHub",
    icon: "new_releases",
    time: "2m",
    title: "Explore the dotfiles",
    body: "Star the repo, open an issue, or read the setup guide.",
    kind: "link",
    href: REPO_URL,
  },
  {
    id: "shell",
    app: "Quickshell",
    icon: "widgets",
    time: "5m",
    title: "You are inside the shell",
    body: "The bar, launcher and this panel are a live UI replica.",
    kind: "info",
  },
];

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

function SliderRow({
  icon,
  label,
  value,
  onChange,
}: {
  icon: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-2.5 py-0.5">
      <MaterialIcon name={icon} size={19} className="shrink-0 text-white/70" />
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={label}
        className="pig-range min-w-0 flex-1"
        style={{ "--fill": `${value}%` } as CSSProperties}
      />
      <span className="w-9 shrink-0 text-right text-[10px] tabular-nums text-white/55">
        {value}%
      </span>
    </div>
  );
}

function QuickToggle({
  icon,
  label,
  active,
  onClick,
  span = 2,
}: {
  icon: string;
  label: string;
  active: boolean;
  onClick: () => void;
  span?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      title={label}
      style={{ gridColumn: `span ${span}` }}
      className={cn(
        "flex h-[58px] min-w-0 items-center justify-center gap-2 rounded-[12px] border px-1.5 text-[10.5px] font-medium transition focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-pig-primary/60",
        active
          ? "border-pig-primary/25 bg-[#401b34] text-[#f2b8dc] hover:bg-[#4b2140]"
          : "border-white/[0.03] bg-[rgba(44,32,40,0.50)] text-white/80 hover:bg-[rgba(44,32,40,0.68)]",
      )}
    >
      <MaterialIcon name={icon} size={22} fill={active} />
      {label ? <span className="truncate">{label}</span> : null}
    </button>
  );
}

function PanelAction({
  icon,
  label,
  onClick,
}: {
  icon: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-[38px] items-center justify-center gap-1.5 rounded-full border border-[var(--layer-border)] bg-[var(--layer-1)] text-[10.5px] text-white/75 transition hover:bg-[var(--layer-1-hover)] hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-pig-primary/60"
    >
      <MaterialIcon name={icon} size={17} />
      {label}
    </button>
  );
}

export default function RightPanel({
  open,
  onClose,
  brightness,
  onBrightnessChange,
  onCopyInstall,
  onNotify,
}: RightPanelProps) {
  const uptime = useUptime();

  const [volume, setVolume] = useState(72);
  const [wifi, setWifi] = useState(true);
  const [bluetooth, setBluetooth] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [silent, setSilent] = useState(false);
  const [audioOn, setAudioOn] = useState(true);
  const [caffeine, setCaffeine] = useState(false);
  const [cloudflare, setCloudflare] = useState(false);
  const [powerSaver, setPowerSaver] = useState(false);

  const [tab, setTab] = useState(0);
  const [notifications, setNotifications] = useState<
    NotificationItem[]
  >(INITIAL_NOTIFICATIONS);
  const [viewDate, setViewDate] = useState<Date | null>(null);
  const [today, setToday] = useState<Date | null>(null);

  const openCalendar = () => {
    setTab(1);
    if (!viewDate) {
      const now = new Date();
      setToday(now);
      setViewDate(now);
    }
  };

  const monthLabel = viewDate
    ? viewDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "Calendar";

  const cells: Array<number | null> = [];
  if (viewDate) {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    for (let i = 0; i < firstDay; i += 1) cells.push(null);
    for (let day = 1; day <= totalDays; day += 1) cells.push(day);
    while (cells.length % 7 !== 0) cells.push(null);
  }

  const goMonth = (offset: number) => {
    if (!viewDate) return;
    setViewDate(
      new Date(viewDate.getFullYear(), viewDate.getMonth() + offset, 1),
    );
  };

  const openNotification = (item: NotificationItem) => {
    if (item.kind === "copy") {
      onCopyInstall();
      return;
    }
    if (item.kind === "link" && item.href) {
      window.open(item.href, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <>
      {/* Click-away layer */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-[55] bg-[#0b080b]/20 transition-opacity duration-200",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        aria-label="Quick settings"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "fixed bottom-2 right-2 top-[52px] z-[60] w-[min(370px,calc(100vw-16px))] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
          open
            ? "translate-x-0 opacity-100"
            : "pointer-events-none translate-x-[calc(100%+16px)] opacity-0",
        )}
      >
        <div className="glass-0 h-full overflow-hidden rounded-[24px] shadow-[0_30px_90px_rgba(0,0,0,0.55)]">
          <div className="pigos-scroll flex h-full flex-col gap-2.5 overflow-y-auto p-2.5">
            {/* Uptime + system buttons */}
            <div className="flex shrink-0 items-center justify-between gap-2">
              <div className="flex h-10 items-center gap-2 rounded-full border border-[var(--layer-border)] bg-[var(--layer-1)] pl-3 pr-4">
                <MaterialIcon
                  name="schedule"
                  size={19}
                  className="text-white/75"
                />
                <span className="text-[11px] text-white/80">
                  Up {formatUptime(uptime)}
                </span>
              </div>

              <div className="flex items-center gap-0.5 rounded-full border border-[var(--layer-border)] bg-[var(--layer-1)] p-1">
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  aria-label="Reload page"
                  title="Reload"
                  className="icon-btn size-8"
                >
                  <MaterialIcon name="restart_alt" size={19} />
                </button>
                <button
                  type="button"
                  onClick={() => onNotify("Settings live inside the PigOS shell")}
                  aria-label="Settings"
                  title="Settings"
                  className="icon-btn size-8"
                >
                  <MaterialIcon name="settings" size={19} />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close quick settings"
                  title="Close"
                  className="icon-btn size-8"
                >
                  <MaterialIcon name="power_settings_new" size={19} />
                </button>
              </div>
            </div>

            {/* Quick sliders */}
            <div className="shrink-0 rounded-[12px] border border-[var(--layer-border)] bg-[var(--layer-1)] px-3 py-2">
              <SliderRow
                icon="light_mode"
                label="Brightness"
                value={brightness}
                onChange={onBrightnessChange}
              />
              <SliderRow
                icon={audioOn ? "volume_up" : "volume_off"}
                label="Volume"
                value={volume}
                onChange={(value) => {
                  setVolume(value);
                  setAudioOn(value > 0);
                }}
              />
            </div>

            {/* Quick toggles */}
            <div className="grid shrink-0 grid-cols-4 gap-1.5">
              <QuickToggle
                icon={wifi ? "wifi" : "wifi_off"}
                label={wifi ? "Wi-Fi" : "Wi-Fi off"}
                active={wifi}
                onClick={() => setWifi((value) => !value)}
              />
              <QuickToggle
                icon={bluetooth ? "bluetooth" : "bluetooth_disabled"}
                label={bluetooth ? "Bluetooth" : "Bluetooth off"}
                active={bluetooth}
                onClick={() => setBluetooth((value) => !value)}
              />
              <QuickToggle
                span={1}
                icon={micOn ? "mic" : "mic_off"}
                label=""
                active={micOn}
                onClick={() => setMicOn((value) => !value)}
              />
              <QuickToggle
                span={1}
                icon={silent ? "notifications_off" : "notifications"}
                label=""
                active={!silent}
                onClick={() => setSilent((value) => !value)}
              />
              <QuickToggle
                icon={audioOn ? "volume_up" : "volume_off"}
                label={audioOn ? "Audio" : "Muted"}
                active={audioOn}
                onClick={() => setAudioOn((value) => !value)}
              />
              <QuickToggle
                icon="coffee"
                label="Idle inhibitor"
                active={caffeine}
                onClick={() => setCaffeine((value) => !value)}
              />
              <QuickToggle
                icon="cloud_lock"
                label={cloudflare ? "Cloudflare 1.1.1.1" : "Cloudflare"}
                active={cloudflare}
                onClick={() => setCloudflare((value) => !value)}
              />
              <QuickToggle
                span={4}
                icon={powerSaver ? "energy_savings_leaf" : "local_fire_department"}
                label={
                  powerSaver ? "Power: Battery Saver" : "Power: Performance"
                }
                active={powerSaver}
                onClick={() => setPowerSaver((value) => !value)}
              />
            </div>

            {/* Notification centre / calendar */}
            <div className="flex min-h-[250px] flex-1 flex-col rounded-[12px] border border-[var(--layer-border)] bg-[var(--layer-1)] p-2">
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => setTab(0)}
                  className={cn(
                    "h-[30px] flex-1 rounded-full text-[10.5px] transition",
                    tab === 0
                      ? "bg-[var(--secondary-container)] text-[var(--on-secondary-container)]"
                      : "text-white/70 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  Notifications
                  {notifications.length > 0 ? ` (${notifications.length})` : ""}
                </button>
                <button
                  type="button"
                  onClick={openCalendar}
                  className={cn(
                    "h-[30px] flex-1 rounded-full text-[10.5px] transition",
                    tab === 1
                      ? "bg-[var(--secondary-container)] text-[var(--on-secondary-container)]"
                      : "text-white/70 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  Calendar
                </button>
              </div>

              <div className="pigos-scroll mt-1.5 flex-1 overflow-y-auto pr-0.5">
                {tab === 0 ? (
                  notifications.length > 0 ? (
                    <div className="flex flex-col gap-0.5">
                      {notifications.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => openNotification(item)}
                          title={item.kind === "copy" ? "Click to copy" : item.title}
                          className="group flex w-full items-start gap-2.5 rounded-[10px] border border-transparent p-2 text-left transition hover:border-white/[0.05] hover:bg-white/[0.04]"
                        >
                          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/[0.06] text-white/70">
                            <MaterialIcon name={item.icon} size={16} fill />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="truncate text-[9.5px] text-white/40">
                                {item.app}
                              </span>
                              <span className="shrink-0 text-[9px] text-white/35">
                                {item.time}
                              </span>
                            </span>
                            <span className="mt-0.5 block truncate text-[11.5px] font-medium text-white/90">
                              {item.title}
                            </span>
                            <span className="mt-0.5 line-clamp-2 block font-mono text-[9px] leading-relaxed text-white/45">
                              {item.body}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 py-6 text-center">
                      <MaterialIcon
                        name="notifications_off"
                        size={34}
                        className="text-white/35"
                      />
                      <span className="text-[11px] text-white/55">
                        You&apos;re all caught up
                      </span>
                    </div>
                  )
                ) : (
                  <div className="flex h-full flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => goMonth(-1)}
                        aria-label="Previous month"
                        className="icon-btn size-7"
                      >
                        <MaterialIcon name="chevron_left" size={19} />
                      </button>
                      <span className="text-[11px] font-semibold text-white/85">
                        {monthLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => goMonth(1)}
                        aria-label="Next month"
                        className="icon-btn size-7"
                      >
                        <MaterialIcon name="chevron_right" size={19} />
                      </button>
                    </div>

                    <div className="grid grid-cols-7">
                      {WEEKDAYS.map((day, index) => (
                        <span
                          key={`${day}-${index}`}
                          className="text-center text-[8.5px] font-semibold text-white/35"
                        >
                          {day}
                        </span>
                      ))}
                    </div>

                    <div className="grid flex-1 grid-cols-7 content-start">
                      {cells.map((day, index) => {
                        const isToday =
                          !!day &&
                          !!viewDate &&
                          !!today &&
                          day === today.getDate() &&
                          viewDate.getMonth() === today.getMonth() &&
                          viewDate.getFullYear() === today.getFullYear();
                        return (
                          <div
                            key={`cell-${index}`}
                            className="grid h-[30px] place-items-center"
                          >
                            {day ? (
                              <span
                                className={cn(
                                  "grid size-[26px] place-items-center rounded-full text-[10.5px]",
                                  isToday
                                    ? "bg-pig-primary font-semibold text-[#1a1017]"
                                    : "text-white/75",
                                )}
                              >
                                {day}
                              </span>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between text-[9.5px]">
                      <span className="text-white/50">
                        {today
                          ? today.toLocaleDateString("en-US", {
                              weekday: "long",
                              day: "2-digit",
                              month: "long",
                            })
                          : ""}
                      </span>
                      <span className="text-pig-primary">Today</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom actions */}
            <div className="grid shrink-0 grid-cols-3 gap-1.5">
              <PanelAction
                icon="delete_sweep"
                label="Clear"
                onClick={() => {
                  setNotifications([]);
                  onNotify("Notifications cleared");
                }}
              />
              <PanelAction
                icon="lock"
                label="Lock"
                onClick={() => onNotify("Lock screen lives inside PigOS")}
              />
              <PanelAction
                icon="power_settings_new"
                label="Session"
                onClick={() => onNotify("Session menu lives inside PigOS")}
              />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
