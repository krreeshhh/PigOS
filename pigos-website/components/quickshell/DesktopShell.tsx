"use client";

import React, { useCallback, useEffect, useState } from "react";
import { TopBar } from "./TopBar";
import { RightPanel } from "./RightPanel";
import { AppLauncher } from "./AppLauncher";
import { WallpaperChanger } from "./WallpaperChanger";
import { Dock } from "./Dock";
import { MaterialSymbol } from "./MaterialSymbol";
import { WALLPAPERS, WallpaperItem } from "@/lib/wallpapers";
import {
  DEFAULT_PIGOS_PALETTE,
  MaterialYouPalette,
  applyPaletteToDocument,
  extractSeedFromImage,
  generateMaterialYouPalette,
} from "@/lib/material-you";

export function DesktopShell() {
  const [activeWorkspace, setActiveWorkspace] = useState(8);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [wallpaperOpen, setWallpaperOpen] = useState(false);

  const [activeWallpaper, setActiveWallpaper] = useState<WallpaperItem>(
    WALLPAPERS[0]
  );
  const [palette, setPalette] = useState<MaterialYouPalette>(
    DEFAULT_PIGOS_PALETTE
  );
  const [autoExtract, setAutoExtract] = useState(true);

  const [brightness, setBrightness] = useState(92);
  const [blurLevel, setBlurLevel] = useState(18);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    applyPaletteToDocument(palette);
  }, [palette]);

  const handleSelectWallpaper = useCallback(
    async (wp: WallpaperItem) => {
      setActiveWallpaper(wp);
      if (!autoExtract) return;

      if (wp.id === "pigos") {
        setPalette(DEFAULT_PIGOS_PALETTE);
        return;
      }

      const extracted = await extractSeedFromImage(wp.file);
      const seed = extracted || wp.seed;
      setPalette(generateMaterialYouPalette(seed, wp.name));
    },
    [autoExtract]
  );

  const handleSelectSeed = useCallback((hex: string, label?: string) => {
    setAutoExtract(false);
    setPalette(generateMaterialYouPalette(hex, label || "Custom Seed"));
  }, []);

  const handleToggleAutoExtract = useCallback(async () => {
    const next = !autoExtract;
    setAutoExtract(next);
    if (next) {
      if (activeWallpaper.id === "pigos") {
        setPalette(DEFAULT_PIGOS_PALETTE);
      } else {
        const extracted = await extractSeedFromImage(activeWallpaper.file);
        setPalette(
          generateMaterialYouPalette(
            extracted || activeWallpaper.seed,
            activeWallpaper.name
          )
        );
      }
    }
  }, [autoExtract, activeWallpaper]);

  const handleResetTheme = useCallback(() => {
    setActiveWallpaper(WALLPAPERS[0]);
    setAutoExtract(true);
    setPalette(DEFAULT_PIGOS_PALETTE);
    setBrightness(92);
    setBlurLevel(18);
  }, []);

  const handleCopyInstall = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(
        "curl -fsSL https://pigos.go-live.me/install | bash"
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }, []);

  // Global keyboard shortcuts matching Hyprland / Quickshell feel
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";

      if ((e.key === "/" && !isInput) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        setWallpaperOpen(false);
        setLauncherOpen((v) => !v);
      } else if (e.key === "Escape") {
        if (launcherOpen) setLauncherOpen(false);
        else if (wallpaperOpen) setWallpaperOpen(false);
        else if (sidebarOpen) setSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [launcherOpen, wallpaperOpen, sidebarOpen]);

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[var(--md-background)]">
      {/* Desktop Wallpaper Layer */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-500"
        style={{
          backgroundImage: `url("${activeWallpaper.file}")`,
          filter: `brightness(${brightness / 100}) blur(${Math.round(
            (blurLevel / 100) * 8
          )}px)`,
          transform: blurLevel > 25 ? "scale(1.03)" : "scale(1)",
        }}
      />

      {/* Subtle Vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at center, transparent 35%, rgba(0, 0, 0, 0.48) 100%)",
        }}
      />

      {/* Minimal Floating Install Pill (bottom above Dock, keeps desktop clean) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[74px] z-20 flex flex-col items-center justify-center gap-2 px-4">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full px-3.5 py-1.5 backdrop-blur-xl transition-colors"
          style={{
            backgroundColor: "var(--qs-layer0)",
            border: "1px solid var(--qs-layer0-border)",
          }}
        >
          <span
            className="text-[11px] font-medium"
            style={{ color: "var(--md-primary)" }}
          >
            $
          </span>
          <code className="text-[11px] sm:text-[12px] tracking-tight text-[var(--md-on-surface)]">
            curl -fsSL https://pigos.go-live.me/install | bash
          </code>
          <button
            type="button"
            onClick={handleCopyInstall}
            title="Copy install command"
            className="flex h-[22px] items-center gap-1 rounded-full px-2 text-[10px] font-semibold transition-colors cursor-pointer"
            style={{
              backgroundColor: "var(--md-primary-container)",
              color: "var(--md-primary)",
            }}
          >
            <MaterialSymbol name={copied ? "check" : "content_copy"} size={12} />
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>

      {/* 1:1 Quickshell TopBar */}
      <TopBar
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={setActiveWorkspace}
        onToggleLauncher={() => {
          setWallpaperOpen(false);
          setLauncherOpen((v) => !v);
        }}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        onToggleWallpaper={() => {
          setLauncherOpen(false);
          setWallpaperOpen((v) => !v);
        }}
        sidebarOpen={sidebarOpen}
        launcherOpen={launcherOpen}
        wallpaperOpen={wallpaperOpen}
      />

      {/* 1:1 Quickshell RightSide Panel */}
      <RightPanel
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        brightness={brightness}
        onBrightnessChange={setBrightness}
        blurLevel={blurLevel}
        onBlurLevelChange={setBlurLevel}
        palette={palette}
        wallpaperName={activeWallpaper.name}
        onOpenWallpaper={() => {
          setLauncherOpen(false);
          setWallpaperOpen(true);
        }}
        onOpenLauncher={() => {
          setWallpaperOpen(false);
          setLauncherOpen(true);
        }}
        onResetTheme={handleResetTheme}
      />

      {/* 1:1 Quickshell AppLauncher (Site Redirections) */}
      <AppLauncher open={launcherOpen} onClose={() => setLauncherOpen(false)} />

      {/* Wallpaper & Material You Changer */}
      <WallpaperChanger
        open={wallpaperOpen}
        onClose={() => setWallpaperOpen(false)}
        activeWallpaper={activeWallpaper}
        onSelectWallpaper={handleSelectWallpaper}
        palette={palette}
        autoExtract={autoExtract}
        onToggleAutoExtract={handleToggleAutoExtract}
        onSelectSeed={handleSelectSeed}
      />

      {/* 1:1 Quickshell Dock / Ledge */}
      <Dock
        sidebarOpen={sidebarOpen}
        launcherOpen={launcherOpen}
        wallpaperOpen={wallpaperOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        onToggleLauncher={() => {
          setWallpaperOpen(false);
          setLauncherOpen((v) => !v);
        }}
        onToggleWallpaper={() => {
          setLauncherOpen(false);
          setWallpaperOpen((v) => !v);
        }}
        onCopyInstall={handleCopyInstall}
        copied={copied}
      />
    </main>
  );
}
