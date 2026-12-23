# PigOS Project Reference

Consolidated project architecture, installation, hardware notes, and upstream attributions for **PigOS** (Arch Linux + Hyprland + Quickshell + Material You).

---

## 1. Installation & Reproduction

### Automated Install
Run the universal installer from the repository root:

```bash
./scripts/install.sh
```

Useful flags (3 installation modes + diagnostics):
- `./scripts/install.sh --all` (`-a`): Mode 1 - Install entire config, full setup, all apps & auto-detected drivers.
- `./scripts/install.sh --core` (`-c`): Mode 2 - Install config only with required core apps & auto-detected drivers.
- `./scripts/install.sh --drivers-only`: Mode 3 - Auto-detect hardware and install drivers only.
- `./scripts/install.sh --scan` (`-s`): Print hardware & driver diagnostic report without changes.
- `./scripts/install.sh --help`: Show all available options.
- `./scripts/install-apps.sh`: Interactive/CLI installer for desktop apps (including `antigravity`, `ghostty`, `fagram-bin`, `vesktop-bin`, `cine`), system tools (`tmux`, `herdr-bin`), and AI agents (`opencode`).

### Manual Reproduction Summary
1. **Base System & Kernel**: `base`, `base-devel`, `linux-lts`, `linux-lts-headers`, `linux-firmware`, `amd-ucode` (or `intel-ucode`), `dkms`, `git`, `efibootmgr`, `grub`.
2. **Swap**: 8 GB `/swapfile` (`chmod 600`, `mkswap`, `swapon`, `/etc/fstab`).
3. **GPU & Power**: `nvidia-open-dkms`, `nvidia-utils`, `libva-nvidia-driver`, `nvidia.NVreg_PreserveVideoMemoryAllocations=1` in `/etc/default/grub`, and `nvidia-suspend` / `nvidia-hibernate` / `nvidia-resume` services.
4. **Packages**: Install from `packages/pacman-runtime.txt`, `packages/fonts.txt`, and (via `yay`) `packages/aur-runtime.txt` and `packages/aur-optional.txt`.
5. **Shell Python Venv**: Create `~/.local/state/quickshell/.venv` with `pillow` and `materialyoucolor` for Matugen/Quickshell palette generation.
6. **Configs & Services**: Deploy `config/*` to `~/.config/`, `bin/*` to `~/.local/bin/`, `home/.bashrc` & `home/.agents/` to `~/`, `system/*` to `/`, and enable system (`sddm`, `NetworkManager`, `bluetooth`) and user (`pipewire`, `wireplumber`, `hypr-pip-helper`, `quickshell`, `hypridle`, `asus-kbd-white`) services.

---

## 2. Architecture & Core Components

- **Compositor (`config/hypr/`)**: Hyprland configured via native Lua (`hyprland.lua`), declarative fallback (`hyprland.conf`), idle/lock (`hypridle.conf`, `hyprlock.conf`), and Picture-in-Picture rules (`pip.lua`).
- **Desktop Shell (`config/quickshell/pigos/`)**: Quickshell PigOS shell (top bar, right sidebar, notification center, OSD, session menu, calendar/to-do/timer) paired with legacy launcher/ledge/auth dialogs in `config/quickshell/`.
- **Theming (`config/pigos/theme/`, `config/matugen/`)**: Dual Material You engine: `generate-theme.py` + `apply-theme.sh` for Hyprland/GTK/Dunst/Ghostty/Yazi/Clipse, and `matugen` + `materialyoucolor` for the PigOS Quickshell palette.
- **Wallpaper Engine (`config/pigos/wallpaper/`)**: 3D Card Carousel picker (`carousel-picker.py`) powered by `awww` / `awww-daemon`, with curated wallpapers in `assets/wallpapers/`.
- **Boot & Login Themes (`assets/themes/`)**:
  - **GRUB (`silent`)**: Minimalist glassmorphic bootloader theme with Red Hat Display/Mono fonts and wallpaper sync (`scripts/grub-wallpaper-randomizer.py`).
  - **SDDM (`hyprland-sddm`)**: Dynamic wallpaper cycling from `~/.wallpaper` with animated blur transitions.
- **Developer & AI Stack**:
  - **IDE**: Antigravity (`antigravity` AUR package, bound to `SUPER + A`).
  - **CLI Agent**: OpenCode (`opencode`), dispatched via `bin/agent` (`DEFAULT_AGENT=opencode` in `home/.bashrc`).
  - **Crash & Maintenance**: `bin/crash`, `bin/crash-watch`, `bin/mechanic`, `bin/mechanic-askpass` (Quickshell `AuthDialog.qml`), and Antigravity skills/rules under `home/.agents/`.

---

## 3. Hardware & System Tuning (`system/`)

- **NVIDIA**: `system/etc/modprobe.d/nvidia.conf` for power management and `/etc/environment` (`LIBVA_DRIVER_NAME=nvidia`).
- **Realtek Wi-Fi & Bluetooth**: `system/etc/modprobe.d/rtw89.conf` (`disable_clkreq=y`), `system/etc/udev/rules.d/99-rtl8852be-pci.rules` (prevent D3cold), and `99-rtl8852bu-autosuspend.rules` (USB BT keepalive).
- **Suspend & Lid**: `system/etc/systemd/logind.conf.d/lid.conf` and `system/usr/lib/systemd/system-sleep/hyprland-suspend`.
- **ASUS TUF Keyboard Backlight**: Rootless sysfs udev rule + `bin/asus-kbd-white` + `asus-kbd-white.service` for static white illumination.

---

## 4. Upstream Attribution & Licenses

- **PigOS Repository**: Released under the [MIT License](LICENSE).
- **Quickshell PigOS Shell (`config/quickshell/pigos/`)**: Vendored and modified fork of [`end-4/dots-hyprland`](https://github.com/end-4/dots-hyprland) (`main` branch), released under **GPL-3.0** (`config/quickshell/pigos/LICENSE-GPL-3.0`).
  - Local modifications: `panelFamilies/PigOSFamily.qml` (removed `SidebarLeft`, `Cheatsheet`, `Polkit`, `WallpaperSelector` loaders), `modules/pigos/bar/BarContent.qml` (removed `LeftSidebarButton` and `ActiveWindow`), `modules/pigos/notificationPopup/NotificationPopup.qml` (`Config.options.notifications.monitor.*` fix), and full PigOS rebranding.
  - `modules/common/widgets/shapes/`: Vendors [`end-4/rounded-polygon-qmljs`](https://github.com/end-4/rounded-polygon-qmljs) (QML/JS port of `rounded-polygon-ts` + Material Design shapes).
  - `assets/icons/fluent/`: Modified icons from Windows 11 by Joshua Oghenekaro Okwe (Figma, **CC BY 4.0**).
  - `defaults/ai/prompts/`: Prompt templates from `end-4/dots-hyprland` (GPL-3.0) and [Nyarch Assistant](https://github.com/NyarchLinux/NyarchAssistant) (GPL-3.0).

---

## 5. Verification

Run the automated repository verification suite:

```bash
./scripts/verify.sh
```
