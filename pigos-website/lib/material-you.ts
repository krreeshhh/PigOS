export interface MaterialYouPalette {
  name: string;
  seed: string;
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  background: string;
  surface: string;
  surfaceVariant: string;
  surfaceSelected: string;
  onSurface: string;
  onSurfaceVariant: string;
  outline: string;
  outlineSubtle: string;
  error: string;
}

// Exact default palette from config/quickshell/Theme.qml (PigOS Obsidian)
export const DEFAULT_PIGOS_PALETTE: MaterialYouPalette = {
  name: "PigOS Obsidian",
  seed: "#e183c2",
  primary: "#e183c2",
  onPrimary: "#121214",
  primaryContainer: "#401b34",
  onPrimaryContainer: "#f8c8e8",
  secondary: "#d8a5ca",
  background: "#130f12",
  surface: "#1f181d",
  surfaceVariant: "#2c2028",
  surfaceSelected: "#401b34",
  onSurface: "#ffffff",
  onSurfaceVariant: "#a5a5aa",
  outline: "#412f3b",
  outlineSubtle: "#25252a",
  error: "#ff6b6b",
};

export const PRESET_SEEDS: { label: string; hex: string }[] = [
  { label: "PigOS Pink", hex: "#e183c2" },
  { label: "Neon Cyan", hex: "#6bd6f2" },
  { label: "TokyoSakura", hex: "#f28eb2" },
  { label: "Crimson", hex: "#ef6b73" },
  { label: "Electric Blue", hex: "#7aa2f7" },
  { label: "Lain Violet", hex: "#b48ead" },
  { label: "Emerald", hex: "#73daca" },
  { label: "Amber", hex: "#e0af68" },
];

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "");
  const num = parseInt(clean.length === 3
    ? clean.split("").map((c) => c + c).join("")
    : clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;

  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Generates a Material You dark tonal palette matching PigOS's Theme.qml structure
 * from any seed color.
 */
export function generateMaterialYouPalette(
  seedHex: string,
  name = "Dynamic"
): MaterialYouPalette {
  if (seedHex.toLowerCase() === DEFAULT_PIGOS_PALETTE.seed.toLowerCase()) {
    return { ...DEFAULT_PIGOS_PALETTE, name };
  }

  const { r, g, b } = hexToRgb(seedHex);
  const { h, s } = rgbToHsl(r, g, b);
  const sat = Math.max(35, Math.min(75, s));

  return {
    name,
    seed: seedHex,
    primary: hslToHex(h, Math.min(82, sat + 10), 74),
    onPrimary: "#121214",
    primaryContainer: hslToHex(h, Math.min(52, sat * 0.72), 19),
    onPrimaryContainer: hslToHex(h, Math.min(88, sat + 12), 88),
    secondary: hslToHex((h + 15) % 360, Math.min(55, sat * 0.65), 76),
    background: hslToHex(h, Math.min(20, sat * 0.25), 7),
    surface: hslToHex(h, Math.min(22, sat * 0.28), 11),
    surfaceVariant: hslToHex(h, Math.min(24, sat * 0.3), 16),
    surfaceSelected: hslToHex(h, Math.min(48, sat * 0.65), 19),
    onSurface: "#ffffff",
    onSurfaceVariant: "#a5a5aa",
    outline: hslToHex(h, Math.min(26, sat * 0.34), 24),
    outlineSubtle: "#25252a",
    error: "#ff6b6b",
  };
}

/**
 * Extracts a vibrant Material You seed color from an image URL using an offscreen canvas.
 */
export async function extractSeedFromImage(imageUrl: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const size = 48;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(null);

        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;

        let bestScore = -1;
        let bestRgb = { r: 225, g: 131, b: 194 };

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const { s, l } = rgbToHsl(r, g, b);
          // Favor saturated mid-tones (Material You chroma heuristic)
          if (l < 15 || l > 88 || s < 18) continue;
          const score = s * 1.5 - Math.abs(l - 58) * 0.6;
          if (score > bestScore) {
            bestScore = score;
            bestRgb = { r, g, b };
          }
        }

        if (bestScore < 0) return resolve(null);
        const hex = `#${[bestRgb.r, bestRgb.g, bestRgb.b]
          .map((v) => v.toString(16).padStart(2, "0"))
          .join("")}`;
        resolve(hex);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });
}

export function applyPaletteToDocument(palette: MaterialYouPalette): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  root.style.setProperty("--md-primary", palette.primary);
  root.style.setProperty("--md-on-primary", palette.onPrimary);
  root.style.setProperty("--md-primary-container", palette.primaryContainer);
  root.style.setProperty("--md-on-primary-container", palette.onPrimaryContainer);
  root.style.setProperty("--md-secondary", palette.secondary);
  root.style.setProperty("--md-background", palette.background);
  root.style.setProperty("--md-surface", palette.surface);
  root.style.setProperty("--md-surface-variant", palette.surfaceVariant);
  root.style.setProperty("--md-surface-selected", palette.surfaceSelected);
  root.style.setProperty("--md-on-surface", palette.onSurface);
  root.style.setProperty("--md-on-surface-variant", palette.onSurfaceVariant);
  root.style.setProperty("--md-outline", palette.outline);
  root.style.setProperty("--md-outline-subtle", palette.outlineSubtle);
  root.style.setProperty("--md-error", palette.error);

  // Derived Quickshell glass tokens matching Theme.qml
  root.style.setProperty("--qs-bar-bg", hexToRgba(palette.background, 0.58));
  root.style.setProperty("--qs-popup-surface", hexToRgba(palette.surface, 0.72));
  root.style.setProperty("--qs-popup-surface-variant", hexToRgba(palette.surfaceVariant, 0.52));
  root.style.setProperty("--qs-popup-surface-selected", hexToRgba(palette.surfaceSelected, 0.65));
  root.style.setProperty("--qs-popup-border", hexToRgba(palette.outline, 0.42));

  root.style.setProperty("--qs-layer0", hexToRgba(palette.background, 0.66));
  root.style.setProperty("--qs-layer0-border", hexToRgba(palette.outline, 0.42));
  root.style.setProperty("--qs-layer1", hexToRgba(palette.surface, 0.55));
  root.style.setProperty("--qs-layer1-hover", hexToRgba(palette.surface, 0.72));
  root.style.setProperty("--qs-layer1-active", hexToRgba(palette.surface, 0.85));
  root.style.setProperty("--qs-layer1-border", hexToRgba(palette.outline, 0.50));
  root.style.setProperty("--qs-layer2", hexToRgba(palette.surfaceVariant, 0.45));
  root.style.setProperty("--qs-layer2-hover", hexToRgba(palette.surfaceVariant, 0.62));
  root.style.setProperty("--qs-secondary-container", hexToRgba(palette.secondary, 0.24));
}
