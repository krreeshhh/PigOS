"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import MaterialIcon from "@/components/MaterialIcon";
import { INSTALL_COMMAND, copyText } from "@/lib/site";
import AppLauncher from "./AppLauncher";
import Dock from "./Dock";
import Features from "./Features";
import Hero from "./Hero";
import RightPanel from "./RightPanel";
import TopBar from "./TopBar";

type Toast = { id: number; message: string };

export default function Shell() {
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [brightness, setBrightness] = useState(82);
  const [toast, setToast] = useState<Toast | null>(null);

  const toastTimer = useRef<number | null>(null);

  const notify = useCallback((message: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message });
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const openLauncher = useCallback(() => {
    setPanelOpen(false);
    setLauncherOpen(true);
  }, []);

  const closeLauncher = useCallback(() => setLauncherOpen(false), []);

  const togglePanel = useCallback(() => {
    setLauncherOpen(false);
    setPanelOpen((value) => !value);
  }, []);

  const closePanel = useCallback(() => setPanelOpen(false), []);

  const copyInstall = useCallback(async () => {
    const copied = await copyText(INSTALL_COMMAND);
    notify(
      copied
        ? "Install command copied"
        : "Copy failed — select the command manually",
    );
  }, [notify]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        !!target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (event.key === "Escape") {
        setLauncherOpen(false);
        setPanelOpen(false);
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPanelOpen(false);
        setLauncherOpen((value) => !value);
        return;
      }

      if (event.metaKey && event.code === "Space") {
        event.preventDefault();
        setPanelOpen(false);
        setLauncherOpen((value) => !value);
        return;
      }

      if (event.metaKey && event.code === "KeyN") {
        event.preventDefault();
        setLauncherOpen(false);
        setPanelOpen((value) => !value);
        return;
      }

      if (
        !typing &&
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault();
        openLauncher();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openLauncher]);

  useEffect(() => {
    if (!launcherOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [launcherOpen]);

  const brightnessFilter = 0.65 + (brightness / 100) * 0.5;
  const saturation = 1 + brightness / 400;

  return (
    <div className="relative min-h-svh overflow-x-clip">
      {/* Wallpaper + ambient layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0b080b]"
      >
        <Image
          src="/wallpapers/pigos-2560.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center transition-[filter] duration-300"
          style={{
            filter: `brightness(${brightnessFilter.toFixed(2)}) saturate(${saturation.toFixed(2)})`,
          }}
        />
        <div className="absolute inset-0 bg-[#0b080b]/15" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_46%_22%_at_50%_50%,rgba(10,8,10,0.9)_0%,rgba(10,8,10,0.62)_55%,transparent_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b080b]/45 via-transparent to-[#0b080b]/65" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(10,8,10,0.28)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_42%_32%_at_50%_74%,rgba(225,131,194,0.1),transparent_70%)]" />
      </div>

      <TopBar
        panelOpen={panelOpen}
        onOpenLauncher={openLauncher}
        onTogglePanel={togglePanel}
        onNotify={notify}
      />

      <main className="relative z-10">
        <Hero onInstall={copyInstall} onOpenLauncher={openLauncher} />
        <Features />
      </main>

      <Dock onOpenLauncher={openLauncher} />

      <RightPanel
        open={panelOpen}
        onClose={closePanel}
        brightness={brightness}
        onBrightnessChange={setBrightness}
        onCopyInstall={copyInstall}
        onNotify={notify}
      />

      <AppLauncher
        key={launcherOpen ? "launcher-open" : "launcher-closed"}
        open={launcherOpen}
        onClose={closeLauncher}
      />

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-[90] -translate-x-1/2">
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            className="animate-pigos-fade-up flex items-center gap-2 whitespace-nowrap rounded-full border border-white/[0.1] bg-[rgba(19,15,18,0.88)] py-2 pl-3 pr-4 text-[11px] text-white/85 shadow-[0_18px_50px_rgba(0,0,0,0.55)] backdrop-blur-2xl"
          >
            <MaterialIcon
              name="check_circle"
              size={17}
              fill
              className="text-pig-primary"
            />
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}
