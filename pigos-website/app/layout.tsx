import type { Metadata, Viewport } from "next";
import "./globals.css";

const title = "PigOS — Arch Linux · Hyprland · Quickshell";
const description =
  "A reproducible Wayland desktop for Arch Linux featuring Hyprland, Quickshell, and Material You dynamic theming.";

export const metadata: Metadata = {
  metadataBase: new URL("https://pigos.go-live.me"),
  title,
  description,
  applicationName: "PigOS",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "PigOS",
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#130f12",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block"
        />
      </head>
      <body className="h-full antialiased">{children}</body>
    </html>
  );
}
