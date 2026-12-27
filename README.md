<div align="center">

<img src="assets/logos/pigos-logo.png" width="180" alt="PigOS Logo" />

# PigOS

### Arch Linux · Hyprland · Quickshell · Material You

A reproducible, fully-integrated Wayland desktop environment built on Arch Linux. Featuring the PigOS Quickshell shell (a fork of upstream dots-hyprland, GPL-3.0) with a Lua-configured Hyprland compositor, automated Material You dynamic color scheme generation from wallpapers, and custom helper daemons.

<p align="center">
  <img src="https://img.shields.io/badge/OS-Arch%20Linux-1793D1?style=flat-square&logo=arch-linux&logoColor=white" alt="Arch Linux" />
  <img src="https://img.shields.io/badge/Compositor-Hyprland%20(Lua)-00C8FF?style=flat-square&logo=hyprland&logoColor=white" alt="Hyprland" />
  <img src="https://img.shields.io/badge/Shell-Quickshell%20(QML)-333333?style=flat-square" alt="Quickshell" />
  <img src="https://img.shields.io/badge/Palette-Material%20You%20Engine-6A1B9A?style=flat-square" alt="Material You" />
  <img src="https://img.shields.io/badge/Terminal-Ghostty-FF6B6B?style=flat-square" alt="Ghostty" />
  <a href="https://huggingface.co/datasets/Krreeshhh/PigOS/resolve/main/PigOS-x86_64.iso?download=true"><img src="https://img.shields.io/badge/Download-PigOS%20ISO%20(3.3GB)-E91E63?style=flat-square&logo=linux&logoColor=white" alt="Download PigOS ISO" /></a>
</p>

</div>

---

<div align="center">
    <h2>• Showcase •</h2>
</div>

| Terminal & Fastfetch | Widgets & Right Sidebar |
| :---: | :---: |
| <img width="1920" height="1080" alt="Terminal with Fastfetch" src="assets/screenshots/fastfetch.png" /> | <img width="1920" height="1080" alt="Widgets & Right Sidebar" src="assets/screenshots/sidebar.png" /> |
| Clean Desktop & Bar | Window Management & Monitoring |
| <img width="1920" height="1080" alt="Clean Desktop & Bar" src="assets/screenshots/desktop.png" /> | <img width="1920" height="1080" alt="Window Management & Monitoring" src="assets/screenshots/window_management.png" /> |

<details>
  <summary>More Screenshots (App Launcher, Session Menu, Floating Utilities & WebApp Manager)</summary>

  | Quickshell App Launcher | Session Menu & Power Controls |
  | :---: | :---: |
  | <img width="1920" height="1080" alt="Quickshell Application Launcher" src="assets/screenshots/launcher.png" /> | <img width="1920" height="1080" alt="Session Menu & Power Controls" src="assets/screenshots/session.png" /> |
  | Floating Windows (Files & Browser) | Quickshell WebApp Manager |
  | <img width="1920" height="1080" alt="Floating Windows (Files & Browser)" src="assets/screenshots/floating_utilities.png" /> | <img width="1920" height="1080" alt="Quickshell WebApp Manager" src="assets/screenshots/webapp_manager.png" /> |

</details>

---

## ⬡ System Architecture & Overview

This setup is built for performance, aesthetics, and deterministic reproduction across fresh Arch installations.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           HYPRLAND (LUA API)                            │
│  ┌──────────────────┐  ┌─────────────────────┐  ┌────────────────────┐  │
│  │    PIGOS      │  │    DYNAMIC THEME    │  │   UNIVERSAL PiP    │  │
│  │  Desktop Bar     │  │   Palette Extractor │  │   Helper Daemon    │  │
│  │  Right Sidebar   │  │   Wallpaper Picker  │  │  Browser Extension │  │
│  │   OSD / Session  │  │   Matugen + Live    │  │   Floating Manager │  │
│  │  Launcher Host   │  │   Reloader          │  │                    │  │
│  └──────────────────┘  └─────────────────────┘  └────────────────────┘  │
│  ┌──────────────────┐  ┌─────────────────────┐  ┌────────────────────┐  │
│  │   APP LAUNCHER   │  │       TERMINAL      │  │    AUDIO & MEDIA   │  │
│  │ Quickshell Native│  │  Ghostty (0.20 op)  │  │ PipeWire / Player  │  │
│  │ WebApps & Plugins│  │  Nautilus / Yazi    │  │ MPRIS Mini Player  │  │
│  └──────────────────┘  └─────────────────────┘  └────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## ◈ Core Components

| Layer | Component | Implementation Details |
| :--- | :--- | :--- |
| **Compositor** | Hyprland | Configured with native Lua API (`hyprland.lua`), custom gestures, blur layer rules, and hotkey bindings. |
| **Desktop Shell** | Quickshell (PigOS fork of upstream dots-hyprland, GPL-3.0) | QML bar with pill workspace pager, right sidebar (uptime, quick toggles, notification centre, calendar/To-Do/Timer), network and bluetooth controls, audio OSD, and session menu. |
| **Launcher** | Quickshell AppLauncher (legacy host) | Native QML full-screen application launcher with integrated webapps and plugin management, with an overview command palette available via `SUPER + TAB`. |
| **Theme Engine** | Material You (`config/pigos/theme`) + `matugen` | Dual engine: `generate-theme.py` for Hyprland/GTK/Dunst/Ghostty, and `matugen` (with `materialyoucolor` venv) for the PigOS shell palette. |
| **Wallpaper Picker** | Custom 3D Carousel | OpenGL and Python wallpaper selector with instant theme regeneration and swww transitions. |
| **Notifications** | Quickshell (PigOS notification server) | Notifications are owned by the PigOS shell; unread badge in the bar, top-right popups. |
| **Picture-in-Picture**| Hypr-PiP | Background Python daemon + Chromium browser extension for universal floating video pin management. |
| **Terminal** | Ghostty | High-performance GPU-accelerated terminal running at 0.20 background opacity with blur. |
| **File Manager** | Nautilus + Yazi | GTK4 graphical manager (Nautilus) alongside terminal file manager (Yazi). |
| **Clipboard** | Clipse | TUI clipboard manager running with dedicated floating window rules. |
| **Display Manager** | SDDM | Custom `hyprland-sddm` theme with dynamic wallpaper autorefresh and reverse-blur focus. |
| **Bootloader** | GRUB | Minimalist `silent` theme with dynamic wallpaper integration. |

---

## ⚡ Keybindings Cheat Sheet

The default modifier key is `SUPER` (`Mod4`).

### ◇ Window Management

| Shortcut | Action |
| :--- | :--- |
| `SUPER + Q` | Close active window |
| `SUPER + V` | Toggle floating mode |
| `SUPER + F` | Toggle fullscreen |
| `SUPER + P` | Toggle pseudo-tiling mode |
| `SUPER + J` | Toggle split direction |
| `SUPER + H / J / K / L` | Move focus in direction |
| `SUPER + 1 - 9` | Switch to workspace 1 to 9 |
| `SUPER + SHIFT + 1 - 9` | Move active window to workspace 1 to 9 |
| `SUPER + MOUSE_LEFT` | Move window interactively |
| `SUPER + MOUSE_RIGHT` | Resize window interactively |

### ◇ System & Shell Launchers

| Shortcut | Action |
| :--- | :--- |
| `SUPER + RETURN` | Launch Ghostty terminal |
| `SUPER + SPACE` | Toggle Quickshell application launcher |
| `SUPER + C` / `SUPER + N` | Toggle PigOS right sidebar |
| `SUPER + SHIFT + N` | Close PigOS right sidebar |
| `SUPER + TAB` | Toggle PigOS overview/search palette |
| `SUPER + E` | Open Nautilus file manager |
| `SUPER + B` | Launch default browser |
| `SUPER + ESCAPE` | Toggle PigOS session & power menu |
| `SUPER + V` (Clipboard) | Open Clipse clipboard history |
| `SUPER + SHIFT + S` | Interactive area screenshot (slurp + grim) |
| `SUPER + W` | Open 3D wallpaper carousel picker |

### ◇ Media & Hardware Keys

| Key | Action |
| :--- | :--- |
| `XF86AudioRaiseVolume` | Volume +5% (Triggers PigOS OSD) |
| `XF86AudioLowerVolume` | Volume -5% (Triggers PigOS OSD) |
| `XF86AudioMute` | Toggle audio mute |
| `XF86MonBrightnessUp` / `F8` | Brightness +5% (Triggers PigOS OSD) |
| `XF86MonBrightnessDown` / `F7` | Brightness -5% (Triggers PigOS OSD) |
| `XF86AudioPlay` / `Pause` | Play / Pause active MPRIS player |
| `XF86AudioNext` / `Prev` | Next / Previous track |

---

## ⬇ Download Bootable ISO

Get the official PigOS Live & Calamares Installer ISO (`PigOS-x86_64.iso`, `3.3 GB` / `3,443,359,744` bytes):

- **Direct ISO Download:** [`PigOS-x86_64.iso`](https://huggingface.co/datasets/Krreeshhh/PigOS/resolve/main/PigOS-x86_64.iso?download=true)
- **GitHub Release & Checksums:** [v2026.12.27 Release](https://github.com/krreeshhh/PigOS/releases/tag/v2026.12.27) ([`SHA256SUMS.txt`](https://github.com/krreeshhh/PigOS/releases/download/v2026.12.27/SHA256SUMS.txt))
- **Hugging Face Mirror:** https://huggingface.co/datasets/Krreeshhh/PigOS

```bash
# Download and verify integrity before flashing
curl -L -o PigOS-x86_64.iso "https://huggingface.co/datasets/Krreeshhh/PigOS/resolve/main/PigOS-x86_64.iso?download=true"
curl -LO "https://github.com/krreeshhh/PigOS/releases/download/v2026.12.27/SHA256SUMS.txt"
sha256sum -c SHA256SUMS.txt
```

```text
SHA256 (PigOS-x86_64.iso) = 6101ed36e197990b0ba36cbb819e2e0222dbb72a392c1fd49e87def62db6c538
```

---

## ⚙ Installation & Deployment

### Prerequisites

- A fresh or existing installation of **Arch Linux**.
- An active internet connection.
- A standard non-root user with `sudo` privileges.

### 1. Clone the Repository

```bash
git clone https://github.com/krreeshhh/PigOS.git ~/PigOS
cd ~/PigOS
```

### 2. Universal Hardware Detection & Launcher

The suite features an Intelligent Hardware Detection Engine (`scripts/install.sh`) that probes the host environment and deploys the appropriate drivers, microcode, kernel headers, hardware acceleration, and quirk fixes for any Arch Linux installation:

* **CPU Microcode:** Auto-probes Intel (`intel-ucode`) and AMD (`amd-ucode`).
* **Kernel Headers:** Automatically pairs with `linux`, `linux-lts`, `linux-zen`, or `linux-hardened`.
* **Graphics Architecture:**
  * **NVIDIA:** Distinguishes Turing+ cards (`nvidia-open-dkms`, modeset, early KMS, power management) from older architectures (`nvidia-dkms`).
  * **AMD Radeon:** Deploys Mesa, Vulkan (`vulkan-radeon`), and VA-API acceleration.
  * **Intel Graphics:** Configures Iris Xe / Arc graphics with `vulkan-intel` and `intel-media-driver`.
  * **Virtual Machines:** Detects QEMU, KVM, VirtualBox, and VMware, deploying matching guest integration daemons.
* **Universal Wi-Fi Stack:** Installs full vendor firmware (`linux-firmware` Realtek, Intel, MediaTek, Qualcomm Atheros, Broadcom, Marvell), `wireless-regdb`, `iw`, `wpa_supplicant`, Broadcom STA drivers (`broadcom-wl-dkms`), and NetworkManager sleep-drop fixes. Includes AMD Zen PCIe ASPM/CLKREQ/D3cold prevention for Realtek RTL8852BE (`rtw89.conf` and `99-rtl8852be-pci.rules`).
* **Universal Bluetooth & Audio Codecs:** BlueZ daemon with `AutoEnable=true`, universal USB Bluetooth keepalive udev rules (`btusb`), WirePlumber autoconnect profiles (`50-bluez.conf`) with `bluetooth-connect` tool for seamless multipoint earphone pairing, and PipeWire high-definition Bluetooth audio codecs (`pipewire-audio` for LDAC, AptX, AAC).
* **Chassis & Power Management:** Automatically scales CPU boost, display refresh rate, and power states for laptops vs desktops.
* **Hardware Quirks:** Auto-detects and patches Realtek Wi-Fi/Bluetooth power bugs, ASUS WMI platforms, and audio DSP controllers (`sof-firmware`).

#### Launch Options

```bash
# Interactive 3-Mode Installer
./scripts/install.sh

# Mode 1: Install entire config + full setup + all apps + auto-detected drivers
./scripts/install.sh --all

# Mode 2: Install config only + required core apps + auto-detected drivers
./scripts/install.sh --core

# Mode 3: Auto-detect hardware and install drivers only
./scripts/install.sh --drivers-only

# Probe and display hardware diagnostics without making changes
./scripts/install.sh --scan
```

---

## ⟡ Repository File Structure

```text
pigos/
├── assets/
│   ├── fonts/               # Custom fonts (The Last Shuriken, Torus, Material Symbols, Google Sans)
│   ├── hypr-pip/            # Chromium extension for Universal Picture-in-Picture
│   ├── screenshots/         # Desktop showcase screenshots
│   ├── share/               # Desktop launcher entries (.desktop) and webapp icons
│   ├── themes/              # Bootloader and login themes (GRUB silent, SDDM hyprland-sddm)
│   └── wallpapers/          # Curated aesthetic wallpaper collection (25 wallpapers + manifest)
├── bin/                     # Standalone helper binaries and CLI tools
├── config/
│   ├── autostart/           # User desktop autostart entries
│   ├── clipse/              # Clipboard manager config and custom theme
│   ├── pigos/            # Unified pigos core (theme engine, wallpaper picker, launcher, config.json)
│   │   └── PigOS -> pigos # Compatibility symlink for legacy path support
│   ├── dunst/               # Notification styling and rules
│   ├── environment.d/       # Session environment variables
│   ├── fastfetch/           # System information display layout
│   ├── ghostty/             # Ghostty terminal config (glass opacity 0.72)
│   ├── gtk-3.0/ & gtk-4.0/  # GTK interface themes and CSS styling
│   ├── gtkrc-2.0            # Legacy GTK2 styling
│   ├── herdr/               # Multi-agent process manager config
│   ├── hypr/                # Hyprland compositor config (hyprland.lua, pip.lua, helper scripts)
│   ├── kdeglobals           # KDE application theming integration
│   ├── matugen/             # Matugen templates & config (PigOS shell palette)
│   ├── mimeapps.list        # Default file type association handlers
│   ├── quickshell/          # Quickshell desktop shell, status bar, and control panels
│   ├── systemd/user/        # Systemd user services (hypr-pip, quickshell, battery-alert)
│   └── yazi/                # Modern terminal file manager configuration
├── home/                    # User home pigos (.bashrc, .bash_profile, Antigravity agent skills)
├── lib/                     # Bundled layer-shell runtime helper libraries
├── metadata/                # Architecture specifications, permission matrices, and path maps
├── packages/                # Explicit package manifests (pacman, AUR, fonts, manual)
├── scripts/                 # Universal installer (install.sh), verification suite, and utilities
├── system/                  # System-level root configuration (/etc, /usr, modprobe, udev)
├── LICENSE                  # MIT license
├── Project.md               # Consolidated architecture, install notes, and attributions
└── README.md                # Documentation and quick-start guide
```

---

## ✦ Verification & Integrity Testing

To verify the integrity of the repository configuration, syntax, and asset trees at any time:

```bash
./scripts/verify.sh
```

This runs a test suite (72 automated checks) covering:
- Directory structures and documentation manifests.
- Pacman and AUR package manifest integrity.
- Hyprland daemon scripts and hotkey bindings.
- Quickshell modular QML plugin trees.
- Shell script syntax verification (`bash -n`) on all `.sh` scripts.
- Python compilation checks (`py_compile`) on all `.py` scripts.
- SDDM and GRUB active theme configurations.
- Wallpaper and font bundle integrity.

---

## License

This configuration is released under the [MIT License](LICENSE), except the vendored PigOS shell tree under `config/quickshell/pigos/`, which is GPL-3.0 and is based on [`end-4/dots-hyprland`](https://github.com/end-4/dots-hyprland) (see [Project.md](Project.md) and `LICENSE-GPL-3.0` inside that tree).
