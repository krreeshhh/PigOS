"use client";

import GitHubIcon from "@/components/GitHubIcon";
import MaterialIcon from "@/components/MaterialIcon";
import { INSTALL_COMMAND, REPO_URL } from "@/lib/site";

type HeroProps = {
  onInstall: () => void;
  onOpenLauncher: () => void;
};

export default function Hero({ onInstall, onOpenLauncher }: HeroProps) {
  return (
    <section
      id="top"
      className="hero-shell relative z-10 flex min-h-svh flex-col items-center justify-center px-4 pb-32 pt-24 text-center"
    >
      <div className="animate-pigos-fade-up mb-5 inline-flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.035] px-3 py-1 text-[9.5px] uppercase tracking-[0.22em] text-white/45 backdrop-blur-xl">
        <span className="size-1.5 rounded-full bg-pig-primary shadow-[0_0_12px_rgba(225,131,194,0.9)]" />
        Arch Linux · Reproducible Dotfiles
      </div>

      <h1 className="hero-title animate-pigos-fade-up text-[clamp(4.75rem,16vw,10.5rem)] leading-[0.82]">
        PigOS
      </h1>

      <p className="animate-pigos-fade-up mt-6 max-w-[35rem] text-[14px] leading-relaxed text-white/55 [animation-delay:80ms] sm:text-[15.5px]">
        A fully-integrated Wayland desktop for Arch Linux — Hyprland, Quickshell
        and Material You,{" "}
        <span className="text-white/85">from wallpaper to shell.</span>
      </p>

      <div className="animate-pigos-fade-up mt-8 w-full max-w-[560px] [animation-delay:140ms]">
        <button
          type="button"
          onClick={onInstall}
          title="Copy the install command"
          className="group flex w-full items-center gap-3 rounded-2xl border border-white/[0.09] bg-[rgba(19,15,18,0.58)] p-2.5 text-left backdrop-blur-2xl transition hover:border-pig-primary/30 hover:bg-[rgba(26,18,25,0.76)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-pig-primary/60"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/[0.06] text-pig-primary">
            <MaterialIcon name="terminal" size={17} />
          </span>
          <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-white/70 transition group-hover:text-white/90 sm:text-[12.5px]">
            {INSTALL_COMMAND}
          </code>
          <span className="grid size-8 shrink-0 place-items-center rounded-lg text-white/35 transition group-hover:bg-white/[0.06] group-hover:text-white/80">
            <MaterialIcon name="content_copy" size={16} />
          </span>
        </button>
      </div>

      <div className="animate-pigos-fade-up mt-4 flex flex-wrap items-center justify-center gap-2.5 [animation-delay:200ms]">
        <button
          type="button"
          onClick={onInstall}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-pig-primary px-5 text-[12.5px] font-semibold text-[#1a1017] shadow-[0_8px_30px_rgba(225,131,194,0.25)] transition hover:bg-[#eda3d4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pig-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#130f12]"
        >
          <MaterialIcon name="download" size={17} />
          Install PigOS
        </button>
        <button
          type="button"
          onClick={onOpenLauncher}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-white/[0.09] bg-white/[0.04] px-5 text-[12.5px] font-medium text-white/85 backdrop-blur-xl transition hover:border-white/[0.16] hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-pig-primary/60"
        >
          <MaterialIcon name="apps" size={17} />
          Open launcher
        </button>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-[12.5px] font-medium text-white/55 transition hover:bg-white/[0.05] hover:text-white"
        >
          <GitHubIcon className="size-[17px]" />
          GitHub
        </a>
      </div>

      <div className="hero-hints animate-pigos-fade-up mt-9 hidden items-center gap-4 text-[10.5px] text-white/35 [animation-delay:260ms] sm:flex">
        <span className="flex items-center gap-1.5">
          <kbd className="keycap">SUPER</kbd>
          <kbd className="keycap">SPACE</kbd>
          launcher
        </span>
        <span className="h-3 w-px bg-white/10" />
        <span className="flex items-center gap-1.5">
          <kbd className="keycap">SUPER</kbd>
          <kbd className="keycap">N</kbd>
          control centre
        </span>
      </div>
    </section>
  );
}
