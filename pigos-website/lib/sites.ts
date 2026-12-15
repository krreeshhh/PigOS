export interface SiteLink {
  id: string;
  name: string;
  subtitle: string;
  url: string;
  icon: string;
  badge: string;
  external: boolean;
}

export const SITE_LINKS: SiteLink[] = [
  {
    id: "github",
    name: "PigOS Dotfiles",
    subtitle: "github.com/krreeshhh/PigOS — Source repository",
    url: "https://github.com/krreeshhh/PigOS",
    icon: "code",
    badge: "GitHub",
    external: true,
  },
  {
    id: "install-route",
    name: "One-Line Install Script",
    subtitle: "pigos.go-live.me/install — Raw bash bootstrapper",
    url: "/install",
    icon: "terminal",
    badge: "Script",
    external: false,
  },
  {
    id: "install-sh",
    name: "Hardware Installer (install.sh)",
    subtitle: "Automatic CPU, GPU, audio & driver probing for Arch",
    url: "https://github.com/krreeshhh/PigOS/blob/main/install.sh",
    icon: "deployed_code",
    badge: "Source",
    external: true,
  },
  {
    id: "quickshell",
    name: "Quickshell Config",
    subtitle: "QML topbar, right sidebar, ledge dock & launcher",
    url: "https://github.com/krreeshhh/PigOS/tree/main/config/quickshell",
    icon: "widgets",
    badge: "QML",
    external: true,
  },
  {
    id: "hyprland",
    name: "Hyprland (Lua API)",
    subtitle: "Compositor rules, animations, blur & keybindings",
    url: "https://github.com/krreeshhh/PigOS/tree/main/config/hypr",
    icon: "grid_view",
    badge: "Wayland",
    external: true,
  },
  {
    id: "material-you",
    name: "Material You Engine",
    subtitle: "Matugen + generate-theme.py dynamic color pipeline",
    url: "https://github.com/krreeshhh/PigOS/tree/main/config/pigos/theme",
    icon: "palette",
    badge: "Theme",
    external: true,
  },
  {
    id: "wallpapers",
    name: "Wallpaper Collection",
    subtitle: "Curated wallpapers & 3D carousel picker",
    url: "https://github.com/krreeshhh/PigOS/tree/main/assets/wallpapers",
    icon: "wallpaper",
    badge: "Assets",
    external: true,
  },
  {
    id: "docs-order",
    name: "Install Order & Manifest",
    subtitle: "Deterministic package & setup sequence",
    url: "https://github.com/krreeshhh/PigOS/blob/main/INSTALL-ORDER.md",
    icon: "menu_book",
    badge: "Docs",
    external: true,
  },
  {
    id: "reproduction",
    name: "Reproduction Guide",
    subtitle: "Fresh Arch Linux deployment checklist",
    url: "https://github.com/krreeshhh/PigOS/blob/main/REPRODUCTION.md",
    icon: "fact_check",
    badge: "Guide",
    external: true,
  },
];
