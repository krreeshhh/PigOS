#!/usr/bin/env bash
# Toggle floating state for the active window.
# When entering floating mode, resize to a small square and center on screen.

set -euo pipefail

active_json=$(hyprctl activewindow -j 2>/dev/null || true)
[ -z "$active_json" ] || [ "$active_json" = "{}" ] && exit 0

if printf '%s\n' "$active_json" | grep -q '"floating": true'; then
    hyprctl dispatch 'hl.dsp.window.float({ action = "toggle" })'
else
    hyprctl --batch 'dispatch hl.dsp.window.float({ action = "toggle" }); dispatch hl.dsp.window.resize({ x = 600, y = 600, relative = false }); dispatch hl.dsp.window.center()'
fi
