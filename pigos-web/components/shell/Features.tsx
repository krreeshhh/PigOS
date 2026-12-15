import MaterialIcon from "@/components/MaterialIcon";
import GitHubIcon from "@/components/GitHubIcon";
import { FEATURES, REPO_URL } from "@/lib/site";

export default function Features() {
  return (
    <section
      aria-labelledby="inside-heading"
      className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-32"
    >
      <div className="mb-4 flex items-center gap-3">
        <h2
          id="inside-heading"
          className="text-[10px] uppercase tracking-[0.3em] text-white/35"
        >
          Inside the dots
        </h2>
        <div className="h-px flex-1 bg-white/[0.06]" />
      </div>

      <div className="grid gap-2.5 sm:grid-cols-3">
        {FEATURES.map((feature) => (
          <article
            key={feature.title}
            className="group rounded-2xl border border-white/[0.055] bg-white/[0.022] p-4 backdrop-blur-md transition hover:border-white/[0.1] hover:bg-white/[0.04]"
          >
            <span className="mb-3 grid size-8 place-items-center rounded-lg bg-white/[0.05] text-pig-primary transition group-hover:bg-pig-primary/[0.12]">
              <MaterialIcon name={feature.icon} size={18} fill />
            </span>
            <h3 className="text-[12.5px] font-medium text-white/90">
              {feature.title}
            </h3>
            <p className="mt-1 text-[11px] leading-relaxed text-white/45">
              {feature.body}
            </p>
          </article>
        ))}
      </div>

      <footer className="mt-12 flex flex-col items-center gap-4 border-t border-white/[0.06] pt-6 text-center">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[10.5px] text-white/40">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition hover:text-white/80"
          >
            <GitHubIcon className="size-3.5" />
            krreeshhh/PigOS
          </a>
          <a href="/install" className="transition hover:text-white/80">
            Install script
          </a>
          <a
            href={`${REPO_URL}/blob/main/LICENSE`}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-white/80"
          >
            MIT license
          </a>
          <span className="text-white/25">
            Quickshell fork of dots-hyprland · GPL-3.0
          </span>
        </div>
        <p className="max-w-md text-[10px] leading-relaxed text-white/25">
          Built for Arch Linux. The bar, launcher and control centre above are a
          live replica of the PigOS Quickshell shell.
        </p>
      </footer>
    </section>
  );
}
