"use client";

import Image from "next/image";
import GitHubIcon from "@/components/GitHubIcon";
import MaterialIcon from "@/components/MaterialIcon";
import { REPO_URL } from "@/lib/site";

type DockProps = {
  onOpenLauncher: () => void;
};

export default function Dock({ onOpenLauncher }: DockProps) {
  return (
    <nav
      aria-label="PigOS dock"
      className="fixed bottom-3 left-1/2 z-30 -translate-x-1/2"
    >
      <div className="flex items-center gap-1 rounded-full border border-[rgba(65,47,59,0.5)] bg-[rgba(19,15,18,0.5)] p-1.5 shadow-[0_18px_60px_rgba(0,0,0,0.55)] backdrop-blur-2xl">
        <a
          href="#top"
          aria-label="PigOS home"
          title="PigOS"
          className="icon-btn size-10 overflow-hidden ring-1 ring-white/[0.06]"
        >
          <Image
            src="/pig-mark.webp"
            alt=""
            width={40}
            height={40}
            className="size-10 rounded-full object-cover"
          />
        </a>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub repository"
          title="GitHub repository"
          className="icon-btn size-10"
        >
          <GitHubIcon className="size-[19px]" />
        </a>
        <button
          type="button"
          onClick={onOpenLauncher}
          aria-label="Open app launcher"
          title="Applications · Super + Space"
          className="icon-btn size-10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-pig-primary/60"
        >
          <MaterialIcon name="apps" size={21} />
        </button>
      </div>
    </nav>
  );
}
