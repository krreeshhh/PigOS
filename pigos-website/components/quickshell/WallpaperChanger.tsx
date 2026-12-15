"use client";

import React from "react";
import { MaterialSymbol } from "./MaterialSymbol";
import { WALLPAPERS, WallpaperItem } from "@/lib/wallpapers";
import { MaterialYouPalette, PRESET_SEEDS } from "@/lib/material-you";

interface WallpaperChangerProps {
  open: boolean;
  onClose: () => void;
  activeWallpaper: WallpaperItem;
  onSelectWallpaper: (wp: WallpaperItem) => void;
  palette: MaterialYouPalette;
  autoExtract: boolean;
  onToggleAutoExtract: () => void;
  onSelectSeed: (hex: string, label?: string) => void;
}

export function WallpaperChanger({
  open,
  onClose,
  activeWallpaper,
  onSelectWallpaper,
  palette,
  autoExtract,
  onToggleAutoExtract,
  onSelectSeed,
}: WallpaperChangerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-[860px] max-w-full max-h-[82vh] flex-col overflow-hidden rounded-[16px] backdrop-blur-2xl"
        style={{
          backgroundColor: "var(--qs-popup-surface)",
          border: "1px solid var(--qs-popup-border)",
          boxShadow: "0 24px 64px rgba(0, 0, 0, 0.65)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-4 py-3"
          style={{ borderBottom: "1px solid var(--qs-popup-border)" }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-[28px] w-[28px] items-center justify-center rounded-full"
              style={{
                backgroundColor: "var(--md-primary-container)",
                color: "var(--md-primary)",
              }}
            >
              <MaterialSymbol name="wallpaper" size={16} />
            </span>
            <div>
              <div className="text-[13px] font-semibold">
                Wallpaper &amp; Material You
              </div>
              <div
                className="text-[10px]"
                style={{ color: "var(--md-on-surface-variant)" }}
              >
                {activeWallpaper.name} · {palette.name} ({palette.primary})
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-[28px] w-[28px] items-center justify-center rounded-full hover:bg-white/10 cursor-pointer"
            style={{ color: "var(--md-on-surface-variant)" }}
            title="Close (Esc)"
          >
            <MaterialSymbol name="close" size={18} />
          </button>
        </div>

        {/* Material You Palette Controls */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5"
          style={{
            backgroundColor: "var(--qs-layer0)",
            borderBottom: "1px solid var(--qs-popup-border)",
          }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleAutoExtract}
              className="flex h-[26px] items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: autoExtract
                  ? "var(--md-primary)"
                  : "var(--qs-layer2)",
                color: autoExtract
                  ? "var(--md-on-primary)"
                  : "var(--md-on-surface-variant)",
              }}
            >
              <MaterialSymbol name="auto_awesome" size={13} />
              <span>Matugen Auto</span>
            </button>

            <div className="h-4 w-px bg-white/10 mx-1" />

            {PRESET_SEEDS.map((seed) => {
              const active =
                palette.seed.toLowerCase() === seed.hex.toLowerCase();
              return (
                <button
                  key={seed.hex}
                  type="button"
                  onClick={() => onSelectSeed(seed.hex, seed.label)}
                  title={seed.label}
                  className="flex h-[24px] w-[24px] items-center justify-center rounded-full transition-transform hover:scale-110 cursor-pointer"
                  style={{
                    backgroundColor: seed.hex,
                    outline: active ? "2px solid var(--md-on-surface)" : "none",
                    outlineOffset: "2px",
                  }}
                >
                  {active && (
                    <MaterialSymbol
                      name="check"
                      size={13}
                      style={{ color: "#121214" }}
                    />
                  )}
                </button>
              );
            })}

            <label
              title="Custom Material You Seed"
              className="relative flex h-[24px] w-[24px] items-center justify-center rounded-full cursor-pointer overflow-hidden border border-white/20"
              style={{ backgroundColor: "var(--qs-layer2)" }}
            >
              <MaterialSymbol name="colorize" size={13} />
              <input
                type="color"
                value={palette.seed}
                onChange={(e) => onSelectSeed(e.target.value, "Custom Seed")}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </label>
          </div>

          {/* Live Tonal Swatches */}
          <div className="hidden sm:flex items-center gap-1 text-[10px]">
            {[
              { label: "pri", color: palette.primary },
              { label: "sec", color: palette.secondary },
              { label: "con", color: palette.primaryContainer },
              { label: "sur", color: palette.surface },
              { label: "bg", color: palette.background },
            ].map((sw) => (
              <span
                key={sw.label}
                title={`${sw.label}: ${sw.color}`}
                className="h-[16px] w-[16px] rounded-full border border-white/15"
                style={{ backgroundColor: sw.color }}
              />
            ))}
          </div>
        </div>

        {/* Wallpaper Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 p-3.5 overflow-y-auto qs-scroll">
          {WALLPAPERS.map((wp) => {
            const isActive = wp.id === activeWallpaper.id;
            return (
              <button
                key={wp.id}
                type="button"
                onClick={() => onSelectWallpaper(wp)}
                className="group relative flex flex-col overflow-hidden rounded-[12px] text-left transition-all cursor-pointer"
                style={{
                  backgroundColor: "var(--qs-layer1)",
                  border: isActive
                    ? "2px solid var(--md-primary)"
                    : "1px solid var(--qs-layer1-border)",
                }}
              >
                <div className="relative aspect-video w-full overflow-hidden bg-black/40">
                  <img
                    src={wp.file}
                    alt={wp.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {isActive && (
                    <span
                      className="absolute top-1.5 right-1.5 flex h-[18px] w-[18px] items-center justify-center rounded-full"
                      style={{
                        backgroundColor: "var(--md-primary)",
                        color: "var(--md-on-primary)",
                      }}
                    >
                      <MaterialSymbol name="check" size={12} />
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-1 px-2 py-1.5">
                  <span className="text-[11px] font-medium truncate">
                    {wp.name}
                  </span>
                  <span
                    className="h-[8px] w-[8px] shrink-0 rounded-full"
                    style={{ backgroundColor: wp.seed }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
