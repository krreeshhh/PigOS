import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

const title = "PigOS — Arch Linux · Hyprland · Quickshell";
const description =
  "A reproducible, fully-integrated Wayland desktop for Arch Linux. Hyprland, Quickshell and Material You, installed with one command.";

export const metadata: Metadata = {
  metadataBase: new URL("https://pigos.go-live.me"),
  title,
  description,
  applicationName: "PigOS",
  keywords: [
    "PigOS",
    "Arch Linux",
    "Hyprland",
    "Quickshell",
    "Material You",
    "dotfiles",
    "Wayland",
    "rice",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "PigOS",
    title,
    description,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "PigOS — Arch Linux, Hyprland, Quickshell and Material You",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#130f12",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* Icon font is loaded once in the root layout, so the Pages Router
            custom-font rule does not apply. `display=block` avoids flashing
            raw ligature names (e.g. "arrow_forward") before the font lands. */}
        {/* eslint-disable-next-line @next/next/google-font-display, @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block"
          precedence="default"
        />
      </head>
      <body className={`${jetbrains.variable} min-h-full font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
