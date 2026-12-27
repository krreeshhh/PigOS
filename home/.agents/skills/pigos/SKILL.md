---
name: pigos
description: "Complete PigOS architecture, repository topology, config/app compatibility rules, updater workflow, global bug/crash GitHub issue filing, and safe GitHub push and ISO release checklist. Activate before modifying PigOS configs, scripts, updater, ISO, pushing changes, or filing global PigOS bugs/crashes."
---

# PigOS Project & Safe Release Skill

Authoritative runbook for working on **PigOS** (Arch Linux + Hyprland + Quickshell Material You) without breaking user desktops, updater syncs, ISO builds, or GitHub repositories.

---

## 1. Repository & Directory Topology

Always know which directory maps where:

| Component | Path | Remote & Visibility | Purpose |
| :--- | :--- | :--- | :--- |
| **PigOS Dotfiles (Source of Truth)** | `/home/krish/PigOS-Dotfiles` | `https://github.com/krreeshhh/PigOS.git` (**Public**, `main`) | Desktop configs, scripts, `bin/`, themes, `pigos-update` OTA source, and official GitHub Release (`latest`). |
| **PigOS ISO Builder (Reference)** | `/home/krish/.gemini/antigravity/scratch/PigOS-ISO` | `https://github.com/krreeshhh/PigOS-ISO` (**Private**, `main`) | Full mirror of PigOS plus `ISO/` (`build-iso.sh`, `archiso/`, `calamares/`, `pigos-postinstall.sh`). |
| **Live Host Configs & Tools** | `~/.config/`, `~/.local/bin/`, `~/.agents/` | Local machine | Active desktop runtime (`qs -p ~/.config/quickshell/pigos`). |
| **Hugging Face ISO Mirror** | `Krreeshhh/PigOS` (`--repo-type dataset`) | https://huggingface.co/datasets/Krreeshhh/PigOS (**Public**) | Hosts `PigOS-x86_64.iso` (3.3 GB, exceeds GitHub's 2 GiB release asset cap) and `PigOS-x86_64.iso.sha256`. |

---

## 2. Core Architecture & Fragile Invariants

Preserve these invariants whenever editing files:

1. **Hyprland (`config/hypr/hyprland.lua`) & Display/Input**
   - Uses Hyprland's Lua API (`hl.*`), cursor settings (`no_hardware_cursors = 1`, `inactive_timeout = 0`), and layer rules for Quickshell namespaces (`quickshell:osk`, `quickshell:screenshot`, etc.).
   - Freeze-frame screenshot tool ([`config/hypr/scripts/screenshot.sh`](file:///home/krish/PigOS-Dotfiles/config/hypr/scripts/screenshot.sh)) captures via `grim`, freezes on `GtkLayerShell.Layer.TOP` with keyboard disabled, selects region via `slurp`, and crops via Pillow so popups and sidebars never disappear when pressing Print.

2. **Quickshell Shell (`config/quickshell/pigos/`)**
   - Running binary is `qs` (`qs -p ~/.config/quickshell/pigos`), **not** `quickshell` (`killall quickshell` misses `qs`; use `pkill -x qs` only when restarting intentionally, and never leave two `qs` instances fighting over `org.freedesktop.Notifications`).
   - **Audio Sliders & Protection:** Route every volume slider (`QuickSliders.qml`, `VolumeMixerEntry.qml`, `MainPageBodySliders.qml`, `VolumeEntry.qml`) through `Audio.setSinkVolume(...)` in `services/Audio.qml`. Direct writes bypass `_userSetUntilMs` and falsely trigger `"Illegal increment"` when clicking or dragging fast.
   - **On-Screen Keyboard (`Ydotool.qml`, `OskKey.qml`, `RippleButton.qml`):** Uses `ydotool` + `ydotoold` (`ydotool.service`). Requires:
     - `ydotool` in `packages/pacman-runtime.txt`
     - `uinput` in `system/etc/modules-load.d/uinput.conf`
     - `input` group in `ISO/calamares/modules/users.conf` & `scripts/install.sh`
     - Globally enabled `ydotool.service` (`default.target.wants/ydotool.service`)
     - FIFO `Process` queue in `Ydotool.qml` + `cancelAction` in `RippleButton.qml` / `OskKey.qml` so key presses never race or get stuck.

3. **Updater (`bin/pigos-update` + `services/PigosUpdates.qml` + `SidebarRightContent.qml`)**
   - Pulls strictly from `https://github.com/krreeshhh/PigOS.git` branch `main`.
   - Never overwrites user customizations in `~/.config/pigos/config.json` (merges missing upstream defaults only) or personal wallpapers in `~/.wallpaper/`.
   - Saves pre-update snapshots to `~/.local/state/pigos/backup/latest` and supports `pigos-update --rollback`.
   - Checks `checkupdates` (`pacman-contrib`); if core desktop packages (`hyprland`, `xdg-desktop-portal-hyprland`, `quickshell`, `ghostty`, `yazi`, `ydotool`, `pipewire`, `wireplumber`, `sddm`, `grub`) are outdated, upgrades via `pacman -Syu` before syncing new configs to prevent config/binary version drift.
   - Validates `hyprctl configerrors` after reload.

4. **GRUB Theme (`assets/themes/grub/pigos/`)**
   - Uses transparent pixel PigOS logo (`logo.png` generated from `logo-clean.png` or dark-stripped `pigos-icon.png`), centered `boot_menu` (`left = 41%`, `width = 24%`), typographic highlight without `selected_item_pixmap_style`, and `.pf2` fonts placed directly in the theme root.
   - Never commit `__pycache__/` inside `assets/themes/grub/pigos/`.

5. **ISO Builder (`PigOS-ISO/ISO/`)**
   - Kernel: `linux-lts` (`vmlinuz-linux-lts` handled by `pigos-prepare-kernel` + `Calamares` unpackfs).
   - Offline bare-metal NVIDIA drivers bundled into `/opt/pigos-drivers/` and cleaned in `pigos-postinstall.sh`.
   - `antigravity` belongs in first-run optional welcome (`ISO/first-run/shell.qml`), not baked into base ISO packages.
   - Ensure `system/etc/environment` always ends with a newline so appended variables never concatenate on one line.

---

## 3. Mandatory Pre-Push Validation Gate

**NEVER push untested changes to `krreeshhh/PigOS` or `krreeshhh/PigOS-ISO`.** Live desktop users receive notifications and can apply `krreeshhh/PigOS` `main` directly via `pigos-update`.

Before every `git commit` / `git push`:

1. **Sync All Three Places Cleanly**
   - Apply matching edits across:
     - Live host (`~/.config/...`, `~/.local/bin/...`, `~/.agents/...`) if running locally
     - `/home/krish/PigOS-Dotfiles`
     - `/home/krish/.gemini/antigravity/scratch/PigOS-ISO`
   - Never hardcode `/home/krish` inside repo files; use `__HOME__` where `install.sh` and `pigos-update` perform path substitution.

2. **Syntax, Style, and Compliance Checks**
   - Check shell syntax:
     ```bash
     bash -n <modified-sh-or-bin-files>
     ```
   - Check Python syntax:
     ```bash
     python3 -m py_compile <modified-py-files>
     ```
   - **Zero Em-Dash (`\u2014`) Check:** `scripts/verify.sh` fails if non-ISO files contain Unicode em dashes (`U+2014`). Verify none were introduced in edited files or `README.md`.
   - Run the verification suite in `PigOS-Dotfiles`:
     ```bash
     cd /home/krish/PigOS-Dotfiles && bash scripts/verify.sh
     ```

3. **Live Runtime Smoke Tests (Match What Changed)**
   - **Hyprland edits:** Run `hyprctl reload && hyprctl configerrors` and confirm zero config errors.
   - **Quickshell QML edits:** Verify `pgrep -ax qs` shows one healthy instance and `qs -p ~/.config/quickshell/pigos ipc show` responds without QML `SyntaxError`/`ReferenceError`.
   - **`bin/pigos-update` edits:** Test in an isolated temporary home (`HOME=/tmp/...`) with `--check --json`, `--apply --user-only --no-reload`, and `--rollback` before pushing! Never test destructive syncs directly without backup verification.

4. **Diff & Secret Hygiene Check**
   - Run `git status --short` and `git diff --cached --stat`.
   - Never stage `__pycache__/`, `*.pyc`, `ISO/.work/`, `ISO/out/*.iso`, temporary scratch files, or credentials (`~/.config/gh/`, `~/.config/ia.ini`, HF tokens).

---

## 4. Safe GitHub Push Procedure

Follow these exact steps to push safely to both repos:

```bash
# 1. Verify PigOS-Dotfiles (krreeshhh/PigOS) first
cd /home/krish/PigOS-Dotfiles
git status --short
# Stage only verified files:
git add <verified-files>
git diff --cached --stat
# Use existing commit author if global git user.name/email are unset:
git -c user.name="$(git log -n 1 --format='%an')" \
    -c user.email="$(git log -n 1 --format='%ae')" \
    commit -m "<clear imperative commit message>"
git push origin main

# 2. Mirror identical shared files to PigOS-ISO (private reference repo) and push
cd /home/krish/.gemini/antigravity/scratch/PigOS-ISO
git status --short
git add <verified-files>
git -c user.name="$(git log -n 1 --format='%an')" \
    -c user.email="$(git log -n 1 --format='%ae')" \
    commit -m "<clear imperative commit message>"
git push origin main
```

**Important Rules:**
- **Never force-push (`git push --force`)** `main` on either repo.
- Keep `krreeshhh/PigOS-ISO` **private** (`gh repo view krreeshhh/PigOS-ISO --json visibility`).
- Remember that pushing to `krreeshhh/PigOS` `main` triggers desktop update notifications for PigOS users within 30 minutes (or on next login), so `main` must always remain clean and boot/reload-safe.

---

## 5. Publishing a New ISO Build (When Needed)

1. Build and rename ISO:
   ```bash
   cd /home/krish/.gemini/antigravity/scratch/PigOS-ISO
   bash ISO/build-iso.sh
   mv -f ISO/out/pigos-*.iso ISO/out/PigOS-x86_64.iso
   (cd ISO/out && sha256sum PigOS-x86_64.iso > PigOS-x86_64.iso.sha256 && cp PigOS-x86_64.iso.sha256 SHA256SUMS.txt)
   ```
2. Upload ISO + checksum to Hugging Face (`Krreeshhh/PigOS`, dataset):
   ```bash
   hf upload Krreeshhh/PigOS ISO/out/PigOS-x86_64.iso PigOS-x86_64.iso --repo-type dataset
   hf upload Krreeshhh/PigOS ISO/out/PigOS-x86_64.iso.sha256 PigOS-x86_64.iso.sha256 --repo-type dataset
   ```
3. Verify Hugging Face CDN headers match the local SHA-256 (`x-linked-etag` and `content-length`):
   ```bash
   curl -sIL "https://huggingface.co/datasets/Krreeshhh/PigOS/resolve/main/PigOS-x86_64.iso?download=true" | grep -iE "^HTTP/|^content-length:|^x-linked-etag:"
   ```
4. Update the `latest` release on `krreeshhh/PigOS` (never on `PigOS-ISO`):
   ```bash
   gh release upload latest ISO/out/PigOS-x86_64.iso.sha256 ISO/out/SHA256SUMS.txt --repo krreeshhh/PigOS --clobber
   ```
   Update release notes if the checksum changed, keeping release text concise and free of AI filler.

---

## 6. Reporting Global Bugs & Crashes to GitHub (`krreeshhh/PigOS`)

When the user encounters a bug, broken hardware rule, missing package/service, installer error, or application/system crash (`systemd-coredump` / `~/.local/state/crashes/`) that affects PigOS **globally** (not just a personal local tweak), file an issue on the public **`krreeshhh/PigOS`** repository.

### Workflow
1. **Diagnose & Verify Scope:**
   - For crashes, follow the `diagnose-crash` skill (`coredumpctl info`, `~/.local/state/crashes/`, `journalctl`).
   - Confirm the issue stems from PigOS configs, scripts, packages, services, or ISO defaults rather than a personal local edit.
2. **Check Existing Issues (No Duplicates):**
   ```bash
   gh issue list --repo krreeshhh/PigOS --state all --search "<keywords>"
   ```
   - If an open issue already tracks the exact problem, add new logs/findings with `gh issue comment <num> --repo krreeshhh/PigOS` instead of opening a duplicate.
3. **Sanitize Diagnostic Data Before Posting:**
   - **Never** include passwords, tokens (`~/.config/gh/`, HF tokens, `ia.ini`), personal usernames/hostnames if sensitive, MAC addresses, serial numbers, or private file contents.
   - Normalize `/home/<username>` paths to `~`.
4. **Create the Issue on `krreeshhh/PigOS`:**
   - Always file public PigOS bugs/crashes on **`krreeshhh/PigOS`** (never on private `krreeshhh/PigOS-ISO` unless tracking private ISO build internals).
   - Include: commit (`~/.local/state/pigos/installed_commit` or `/etc/pigos-commit`), kernel (`uname -r`), GPU/hardware summary (`lspci -nn`), package version (`pacman -Q <pkg>`), exact reproduction steps, and sanitized logs/`hyprctl configerrors`/backtrace.
   ````bash
   gh issue create --repo krreeshhh/PigOS \
     --title "[Bug|Crash] Concise summary of the global issue" \
     --body "$(cat <<'EOF'
   ### Summary
   <What failed globally and how to reproduce it>

   ### System Info
   - PigOS commit: `<short-sha>`
   - Kernel: `<uname -r>`
   - Package(s): `<pacman -Q ...>`
   - Hardware: `<CPU / GPU / relevant device>`

   ### Logs / Backtrace
   ```text
   <sanitized error output or stack trace>
   ```

   ### Root Cause & Proposed Fix
   <Diagnosed cause or linked fix commit if already patched>
   EOF
   )"
   ````
5. **If Also Patched Immediately:**
   - Apply and validate the fix across host, `PigOS-Dotfiles`, and `PigOS-ISO` using Section 3 & Section 4, push to `main`, and comment/close the GitHub issue referencing the fix commit:
     ```bash
     gh issue close <num> --repo krreeshhh/PigOS --comment "Fixed globally in commit <short-sha> (available via pigos-update)."
     ```

---

## 7. Integrated PigOS Companion Skills, Rules & Maintenance Policy

PigOS bundles a modular agent skill and rule suite under `~/.agents/` (synced from `home/.agents/` in both `PigOS-Dotfiles` and `PigOS-ISO`). Read and follow these companion files alongside this skill depending on the task:

| Skill / Rule | Location | Scope & Key Conventions |
| :--- | :--- | :--- |
| **`mechanic` (`/mechanic`)** | [`~/.agents/skills/mechanic/SKILL.md`](file:///home/krish/.agents/skills/mechanic/SKILL.md) | Master Arch Linux & Wayland maintenance runbook. Enforces autonomous execution, `SUDO_ASKPASS="$HOME/.local/bin/mechanic-askpass" sudo -A` graphical elevation (`AuthDialog.qml` / Rofi / `pinentry-qt`), native packaging only (`pacman` + `yay`; **no Flatpaks, Snaps, or Nix**), ASUS TUF (`FA506NFR` / Ryzen 7 7435HS + RTX 2050 `nvidia-open-dkms` / static white `asus::kbd_backlight`) hardware profile, Realtek Wi-Fi/BT fixes, and 8 GB `/swapfile` policy. |
| **`mechanic` Rule** | `home/.agents/rules/mechanic.md` (`~/.agents/rules/mechanic.md`) | `model_decision` rule activating the Mechanic persona and routing crash, Quickshell, Hyprland, and theming tasks cleanly without overwriting user styling or glass corner fillets. |
| **`diagnose-crash`** | [`~/.agents/skills/diagnose-crash/SKILL.md`](file:///home/krish/.agents/skills/diagnose-crash/SKILL.md) | Crash & coredump triage using `crash-watch.service`, `bin/crash`, `~/.local/state/crashes/crash_*.md`, `coredumpctl info`, and `journalctl _PID=<pid>`. Pair with **Section 6** above whenever a crash turns out to be a global PigOS defect. |
| **`quickshell-dev`** | [`~/.agents/skills/quickshell-dev/SKILL.md`](file:///home/krish/.agents/skills/quickshell-dev/SKILL.md) | Quickshell Wayland layer-shell UI development (`Theme` tokens, bars, popups, IPC handlers, `WlrLayershell` layering/keyboard focus). Remember the PigOS active shell runs via `qs -p ~/.config/quickshell/pigos` (with legacy fallback dialogs in `~/.config/quickshell/`). |
| **`hyprland-config`** | [`~/.agents/skills/hyprland-config/SKILL.md`](file:///home/krish/.agents/skills/hyprland-config/SKILL.md) | Hyprland Lua/Hyprlang tuning (`hyprland.lua`, `hyprland.conf`, `pip.lua`), `SUPER` keybinds, blur layer rules, and `hyprctl reload` / `hyprctl configerrors` checks. |
| **`theme-manager`** | [`~/.agents/skills/theme-manager/SKILL.md`](file:///home/krish/.agents/skills/theme-manager/SKILL.md) | Material You / glass color pipeline (`~/.config/pigos/theme/colors.json`, `generate-theme.py`, `apply-theme.sh`, `matugen`, `awww`), plus live `quickshell ipc call shell reloadTheme` propagation. |
| **`find-skills`** | [`~/.agents/skills/find-skills/SKILL.md`](file:///home/krish/.agents/skills/find-skills/SKILL.md) | Discovering/installing additional open-ecosystem agent skills via `npx skills`. |

### Quick Elevation & Helper Binary Map (`~/.local/bin/`)
- **`mechanic-askpass` / `mechanic`**: Graphical sudo askpass modal (`SUDO_ASKPASS="$HOME/.local/bin/mechanic-askpass" sudo -A ...`).
- **`pigos-update`**: OTA updater (`--check`, `--apply`, `--full`, `--rollback`) syncing strictly from `krreeshhh/PigOS` `main`.
- **`crash` / `crash-watch`**: Automated systemd-coredump capture and diagnostic markdown generator.
- **`power-profile-manager` / `rtw89-watchdog` / `patch-hyprland-blur`**: System hardware power, Realtek Wi-Fi ASPM/watchdog, and Hyprland frosted-blur patch helpers.
- **`asus-kbd-white` / `bluetooth-connect` / `cloudflare-dns` / `ledge` / `hypr-pip-helper`**: Static white TUF RGB initializer, multipoint BT connector, DNS switcher, file shelf, and PiP helper daemon.
