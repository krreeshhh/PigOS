export const SITE_URL = "https://pigos.go-live.me";
export const REPO_URL = "https://github.com/krreeshhh/PigOS";
export const INSTALL_URL = `${SITE_URL}/install`;
export const INSTALL_COMMAND = `curl -fsSL ${INSTALL_URL} | bash`;

export type SiteLink = {
  name: string;
  subtitle: string;
  icon: string;
  chip: string;
  href: string;
  brand?: "github";
};

export const SITE_LINKS: SiteLink[] = [
  {
    name: "Install PigOS",
    subtitle: "One-line installer · curl | bash",
    icon: "terminal",
    chip: "Script",
    href: "/install",
  },
  {
    name: "GitHub Repository",
    subtitle: "Source code, dotfiles & history",
    icon: "folder",
    chip: "Repo",
    href: REPO_URL,
    brand: "github",
  },
  {
    name: "Documentation",
    subtitle: "Setup guide, keybindings & FAQ",
    icon: "menu_book",
    chip: "Docs",
    href: `${REPO_URL}#readme`,
  },
  {
    name: "Releases",
    subtitle: "Changelogs & versioned builds",
    icon: "new_releases",
    chip: "Release",
    href: `${REPO_URL}/releases`,
  },
  {
    name: "Report an Issue",
    subtitle: "Bugs & feature requests",
    icon: "bug_report",
    chip: "Issues",
    href: `${REPO_URL}/issues`,
  },
  {
    name: "License",
    subtitle: "MIT · GPL-3.0 Quickshell fork",
    icon: "verified_user",
    chip: "License",
    href: `${REPO_URL}/blob/main/LICENSE`,
  },
];

export const FEATURES = [
  {
    icon: "palette",
    title: "Material You",
    body: "A palette pulled from your wallpaper and pushed through every surface.",
  },
  {
    icon: "widgets",
    title: "Quickshell shell",
    body: "The bar, launcher and control centre you are using right now.",
  },
  {
    icon: "developer_board",
    title: "Hyprland, scripted",
    body: "A Lua-configured tiling compositor with sane, reproducible defaults.",
  },
] as const;

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "0";
      area.style.left = "0";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const copied = document.execCommand("copy");
      area.remove();
      return copied;
    } catch {
      return false;
    }
  }
}
