import Link from "next/link";
import MaterialIcon from "@/components/MaterialIcon";

export default function NotFound() {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center gap-5 bg-[#0b080b] px-6 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_50%_40%,rgba(225,131,194,0.09),transparent_70%)]"
      />
      <span className="relative grid size-14 place-items-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-pig-primary">
        <MaterialIcon name="explore_off" size={26} fill />
      </span>
      <div className="relative">
        <p className="text-[10px] uppercase tracking-[0.3em] text-white/35">
          404
        </p>
        <h1 className="mt-2 text-[26px] font-light tracking-tight text-white/90">
          Nothing lives here
        </h1>
        <p className="mt-2 max-w-xs text-[12px] leading-relaxed text-white/45">
          That workspace does not exist. Head back to the desktop.
        </p>
      </div>
      <Link
        href="/"
        className="relative inline-flex h-9 items-center gap-2 rounded-full bg-pig-primary px-4 text-[12px] font-semibold text-[#1a1017] transition hover:bg-[#eda3d4]"
      >
        <MaterialIcon name="home" size={16} />
        Return home
      </Link>
    </main>
  );
}
