"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import GitHubIcon from "@/components/GitHubIcon";
import MaterialIcon from "@/components/MaterialIcon";
import { cn } from "@/lib/cn";
import { SITE_LINKS, type SiteLink } from "@/lib/site";

type AppLauncherProps = {
  open: boolean;
  onClose: () => void;
};

export default function AppLauncher({ open, onClose }: AppLauncherProps) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return SITE_LINKS;
    return SITE_LINKS.filter((link) =>
      `${link.name} ${link.subtitle} ${link.chip}`
        .toLowerCase()
        .includes(needle),
    );
  }, [query]);

  const activeIndex =
    filtered.length === 0 ? -1 : Math.min(selected, filtered.length - 1);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    document
      .getElementById(`pigos-site-${activeIndex}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const activate = useCallback(
    (item: SiteLink) => {
      window.open(item.href, "_blank", "noopener,noreferrer");
      onClose();
    },
    [onClose],
  );

  const onSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const count = filtered.length;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (count > 0) setSelected((activeIndex + 1) % count);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (count > 0) setSelected((activeIndex - 1 + count) % count);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      const item = filtered[activeIndex];
      if (item) activate(item);
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === "Tab") {
      event.preventDefault();
      if (count > 0) {
        setSelected(
          event.shiftKey
            ? (activeIndex - 1 + count) % count
            : (activeIndex + 1) % count,
        );
      }
    }
  };

  return (
    <div
      className={cn(
        "fixed inset-0 z-[80] flex items-center justify-center p-3",
        open ? "" : "pointer-events-none",
      )}
      inert={!open}
    >
      {/* Backdrop scrim */}
      <button
        type="button"
        aria-label="Close launcher"
        tabIndex={-1}
        onClick={onClose}
        className={cn(
          "absolute inset-0 cursor-default bg-black/25 transition-opacity duration-200",
          open ? "opacity-100" : "opacity-0",
        )}
      />

      {/* Launcher card */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="PigOS app launcher"
        onClick={(event) => event.stopPropagation()}
        className={cn(
          "relative flex h-[min(540px,calc(100dvh-88px))] w-[min(580px,calc(100vw-24px))] flex-col overflow-hidden rounded-[20px] border border-white/[0.12] bg-[rgba(19,15,18,0.82)] shadow-[0_36px_120px_rgba(0,0,0,0.7)] backdrop-blur-2xl transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
          open ? "scale-100 opacity-100" : "scale-[0.96] opacity-0",
        )}
      >
        {/* Search bar */}
        <div className="m-3.5 mb-2 flex h-[52px] shrink-0 items-center gap-3 rounded-[14px] border border-white/[0.08] bg-white/[0.05] px-3 transition focus-within:border-pig-primary/40 focus-within:bg-white/[0.06]">
          <span className="grid size-[34px] shrink-0 place-items-center rounded-[10px] bg-white/[0.06]">
            <MaterialIcon
              name="search"
              size={19}
              fill
              className={query ? "text-pig-primary" : "text-white/55"}
            />
          </span>

          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
            }}
            onKeyDown={onSearchKeyDown}
            placeholder="Search sites, docs, downloads.."
            aria-label="Search sites"
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/40"
          />

          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelected(0);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="icon-btn size-[30px] shrink-0 text-white/55"
            >
              <MaterialIcon name="close" size={17} />
            </button>
          )}
        </div>

        {/* Results */}
        <div
          role="listbox"
          aria-label="Sites"
          className="pigos-scroll relative flex-1 overflow-y-auto px-2.5 pb-1.5"
        >
          {filtered.length > 0 ? (
            <div className="flex flex-col gap-0.5">
              {filtered.map((item, index) => {
                const isSelected = index === activeIndex;
                return (
                  <a
                    key={item.name}
                    id={`pigos-site-${index}`}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setSelected(index)}
                    onClick={onClose}
                    className={cn(
                      "relative flex h-[50px] w-full shrink-0 items-center gap-3 rounded-[12px] border px-4 pr-3 transition-colors duration-100",
                      isSelected
                        ? "border-pig-primary/[0.32] bg-pig-primary/[0.15]"
                        : "border-transparent hover:bg-white/[0.05]",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute left-1 top-1/2 w-[3px] -translate-y-1/2 rounded-full bg-pig-primary transition-all duration-100",
                        isSelected ? "h-[22px] opacity-100" : "h-0 opacity-0",
                      )}
                    />

                    <span
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-[10px] border transition-colors",
                        isSelected
                          ? "border-white/[0.12] bg-white/[0.09] text-white"
                          : "border-white/[0.04] bg-white/[0.05] text-white/70",
                      )}
                    >
                      {item.brand === "github" ? (
                        <GitHubIcon className="size-[18px]" />
                      ) : (
                        <MaterialIcon name={item.icon} size={19} fill />
                      )}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block truncate text-[10px] transition-colors",
                          isSelected ? "text-white/65" : "text-white/40",
                        )}
                      >
                        {item.subtitle}
                      </span>
                      <span
                        className={cn(
                          "block truncate text-[13px] text-white",
                          isSelected && "font-semibold",
                        )}
                      >
                        {item.name}
                      </span>
                    </span>

                    <span
                      className={cn(
                        "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors",
                        isSelected
                          ? "border-pig-primary/[0.32] bg-pig-primary/[0.18] text-pig-secondary"
                          : "border-white/[0.08] bg-white/[0.06] text-white/60",
                      )}
                    >
                      {item.chip}
                    </span>
                  </a>
                );
              })}
            </div>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 text-center">
              <MaterialIcon
                name="search_off"
                size={46}
                fill
                className="text-white/45"
              />
              <span className="text-[14px] font-medium text-white/85">
                No sites found
              </span>
              <span className="text-[11px] text-white/40">
                Try a different search term
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mx-3.5 flex h-[42px] shrink-0 items-center justify-between gap-2 border-t border-white/[0.06]">
          <span className="flex items-center gap-1.5 text-[10.5px] text-white/45">
            <MaterialIcon name="apps" size={14} />
            {query
              ? `${filtered.length} ${filtered.length === 1 ? "match" : "matches"}`
              : `${filtered.length} sites`}
          </span>

          <div className="flex items-center gap-2.5 text-[9.5px] text-white/40">
            <span className="hidden items-center gap-1.5 sm:flex">
              <kbd className="keycap">↑↓</kbd>
              navigate
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="keycap">↵</kbd>
              launch
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="keycap px-2">esc</kbd>
              close
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
