export interface WallpaperItem {
  id: string;
  name: string;
  file: string;
  seed: string;
  tag: string;
}

export const WALLPAPERS: WallpaperItem[] = [
  {
    id: "pigos",
    name: "PigOS Obsidian",
    file: "/wallpapers/PigOS.png",
    seed: "#e183c2",
    tag: "Default",
  },
  {
    id: "japanese-neon",
    name: "Japanese Neon",
    file: "/wallpapers/Japanese Neon.png",
    seed: "#56cfe1",
    tag: "Cyber",
  },
  {
    id: "tokyo-pink",
    name: "Tokyo Pink",
    file: "/wallpapers/Tokyo Pink.png",
    seed: "#f28eb2",
    tag: "Sakura",
  },
  {
    id: "makima",
    name: "Makima",
    file: "/wallpapers/Makima.png",
    seed: "#ef6b73",
    tag: "Crimson",
  },
  {
    id: "lain",
    name: "Lain",
    file: "/wallpapers/Lain.png",
    seed: "#b48ead",
    tag: "Wired",
  },
  {
    id: "blue-girl",
    name: "Blue Girl",
    file: "/wallpapers/Blue Girl.png",
    seed: "#7aa2f7",
    tag: "Cobalt",
  },
  {
    id: "rain-dark",
    name: "Rain Dark",
    file: "/wallpapers/Rain Dark.png",
    seed: "#73daca",
    tag: "Minimal",
  },
  {
    id: "wings-dark",
    name: "Wings Dark",
    file: "/wallpapers/Wings Dark.png",
    seed: "#c0caf5",
    tag: "Monochrome",
  },
  {
    id: "horns-red",
    name: "Horns Red",
    file: "/wallpapers/Horns Red.png",
    seed: "#f7768e",
    tag: "Scarlet",
  },
  {
    id: "focus",
    name: "Focus",
    file: "/wallpapers/Focus.png",
    seed: "#e0af68",
    tag: "Amber",
  },
];
