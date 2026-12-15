"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MaterialSymbol } from "./MaterialSymbol";
import { SITE_LINKS, SiteLink } from "@/lib/sites";

interface AppLauncherProps {
  open: boolean;
  onClose: () => void;
}

export function AppLauncher({ open, onClose }: AppLauncherProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SITE_LINKS;
    return SITE_LINKS.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex((prev) =>
      filtered.length === 0 ? 0 : Math.min(prev, filtered.length - 1)
    );
  }, [filtered.length]);

  const launchSite = (item: SiteLink) => {
    onClose();
    if (item.external) {
      window.open(item.url, "_blank", "noopener,noreferrer");
    } else {
      router.push(item.url);
    }
  };

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) =>
          filtered.length === 0 ? 0 : (i + 1) % filtered.length
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) =>
          filtered.length === 0 ? 0 : (i - 1 + filtered.length) % filtered.length
        );
      } else if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault();
        launchSite(filtered[selectedIndex]);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-[560px] max-w-full flex-col overflow-hidden rounded-[16px] backdrop-blur-2xl transition-all"
        style={{
          backgroundColor: "var(--qs-popup-surface)",
          border: "1px solid var(--qs-popup-border)",
          boxShadow: "0 24px 64px rgba(0, 0, 0, 0.65)",
        }}
      >
        {/* Top Search Input matching launcher.png */}
        <div className="p-3 pb-2">
          <div
            className="flex h-[44px] items-center gap-2.5 rounded-[12px] px-3.5"
            style={{
              backgroundColor: "var(--qs-layer0)",
              border: "1px solid var(--qs-layer1-border)",
            }}
          >
            <MaterialSymbol
              name="search"
              size={18}
              style={{ color: "var(--md-on-surface-variant)" }}
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              placeholder="Search sites, docs, scripts.."
              className="w-full bg-transparent text-[13px] outline-none placeholder:opacity-60"
              style={{ color: "var(--md-on-surface)" }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-[11px] cursor-pointer opacity-60 hover:opacity-100"
              >
                <MaterialSymbol name="close" size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Site Redirection List matching launcher.png */}
        <div className="max-h-[380px] overflow-y-auto qs-scroll px-2.5 py-1 flex flex-col gap-1">
          {filtered.length === 0 ? (
            <div
              className="py-10 text-center text-[12px]"
              style={{ color: "var(--md-on-surface-variant)" }}
            >
              No matching sites found
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => launchSite(item)}
                  className="relative flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isSelected
                      ? "var(--qs-popup-surface-selected)"
                      : "transparent",
                    border: isSelected
                      ? "1px solid var(--qs-popup-border)"
                      : "1px solid transparent",
                  }}
                >
                  {/* Left vertical accent bar on selected item (matching launcher.png) */}
                  {isSelected && (
                    <span
                      className="absolute left-1 top-2 bottom-2 w-[3px] rounded-full"
                      style={{ backgroundColor: "var(--md-primary)" }}
                    />
                  )}

                  <div
                    className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[8px]"
                    style={{
                      backgroundColor: isSelected
                        ? "var(--md-primary-container)"
                        : "var(--qs-layer2)",
                      color: isSelected
                        ? "var(--md-primary)"
                        : "var(--md-on-surface)",
                    }}
                  >
                    <MaterialSymbol name={item.icon} size={18} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div
                      className="text-[10px] truncate"
                      style={{ color: "var(--md-on-surface-variant)" }}
                    >
                      {item.subtitle}
                    </div>
                    <div
                      className="text-[13px] font-semibold truncate"
                      style={{ color: "var(--md-on-surface)" }}
                    >
                      {item.name}
                    </div>
                  </div>

                  <span
                    className="shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium"
                    style={{
                      backgroundColor: "var(--qs-layer2)",
                      border: "1px solid var(--qs-layer1-border)",
                      color: isSelected
                        ? "var(--md-primary)"
                        : "var(--md-on-surface-variant)",
                    }}
                  >
                    {item.badge}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hints matching launcher.png */}
        <div
          className="flex items-center justify-between px-3.5 py-2.5 text-[11px]"
          style={{
            borderTop: "1px solid var(--qs-popup-border)",
            color: "var(--md-on-surface-variant)",
          }}
        >
          <div className="flex items-center gap-1.5">
            <MaterialSymbol name="apps" size={14} />
            <span>{filtered.length} sites</span>
          </div>

          <div className="flex items-center gap-2.5 text-[10px]">
            <span className="flex items-center gap-1">
              <kbd
                className="rounded px-1.5 py-0.5"
                style={{
                  backgroundColor: "var(--qs-layer2)",
                  color: "var(--md-on-surface)",
                }}
              >
                ↑↓
              </kbd>
              navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd
                className="rounded px-1.5 py-0.5"
                style={{
                  backgroundColor: "var(--qs-layer2)",
                  color: "var(--md-on-surface)",
                }}
              >
                ↵
              </kbd>
              open
            </span>
            <span className="flex items-center gap-1">
              <kbd
                className="rounded px-1.5 py-0.5"
                style={{
                  backgroundColor: "var(--qs-layer2)",
                  color: "var(--md-on-surface)",
                }}
              >
                esc
              </kbd>
              close
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
