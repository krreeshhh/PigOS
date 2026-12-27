#!/usr/bin/env bash
# ==========================================================
# screenshot.sh - Hyprland Screenshot Tool with Freeze-Frame, Clipboard & Notification
# ==========================================================
set -euo pipefail

DIR="$HOME/Pictures/Screenshots"
mkdir -p "$DIR"

TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
FILE="$DIR/Screenshot_${TIMESTAMP}.png"
MODE="${1:-area}"

# Load dynamic Material You theme colors if available
THEME_CONF="$HOME/.config/PigOS/theme/colors.conf"
if [ -f "$THEME_CONF" ]; then
    # shellcheck source=/dev/null
    source "$THEME_CONF"
fi

BORDER_COL="${PRIMARY:-#e6e1e1}"
BG_COL="${BACKGROUND:-#141313}"

# Copy image to clipboard via wl-copy (with Python GTK fallback)
copy_to_clipboard() {
    local target="$1"
    if command -v wl-copy >/dev/null 2>&1; then
        wl-copy --type image/png < "$target"
    else
        python3 -c "
import gi, sys
gi.require_version('Gtk', '3.0')
gi.require_version('Gdk', '3.0')
from gi.repository import Gtk, Gdk, GdkPixbuf

try:
    pixbuf = GdkPixbuf.Pixbuf.new_from_file(sys.argv[1])
    cb = Gtk.Clipboard.get(Gdk.SELECTION_CLIPBOARD)
    cb.set_image(pixbuf)
    cb.store()
except Exception as e:
    sys.stderr.write(f'Clipboard error: {e}\n')
" "$target" 2>/dev/null || true
    fi
}

FREEZE_PID=""
TMP_FULL=""
cleanup() {
    [ -n "$FREEZE_PID" ] && kill "$FREEZE_PID" 2>/dev/null || true
    [ -n "$TMP_FULL" ] && rm -f "$TMP_FULL" 2>/dev/null || true
}
trap cleanup EXIT

# Capture screen or area
if [ "$MODE" = "full" ]; then
    grim "$FILE"
else
    # 1. Capture full screen BEFORE slurp steals focus (preserves open popups, dropdowns, & sidebar)
    TMP_FULL="/tmp/pigos_shot_freeze_$$.png"
    grim "$TMP_FULL"

    # 2. Show non-focus-stealing frozen frame overlay so popups stay visible during slurp drag
    python3 - "$TMP_FULL" <<'PYEOF' &
import json, signal, subprocess, sys
try:
    import gi
    gi.require_version("Gtk", "3.0")
    gi.require_version("GtkLayerShell", "0.1")
    from gi.repository import Gtk, Gdk, GdkPixbuf, GtkLayerShell, GLib

    img_path = sys.argv[1]
    mons = json.loads(subprocess.check_output(["hyprctl", "monitors", "-j"]).decode())
    if not mons:
        sys.exit(0)

    def logical_size(m):
        lw = m["width"] / m["scale"]
        lh = m["height"] / m["scale"]
        if m.get("transform", 0) in (1, 3, 5, 7):
            lw, lh = lh, lw
        return lw, lh

    min_x = min(m["x"] for m in mons)
    min_y = min(m["y"] for m in mons)
    max_x = max(m["x"] + logical_size(m)[0] for m in mons)
    max_y = max(m["y"] + logical_size(m)[1] for m in mons)

    full = GdkPixbuf.Pixbuf.new_from_file(img_path)
    sx = full.get_width() / max(1.0, (max_x - min_x))
    sy = full.get_height() / max(1.0, (max_y - min_y))

    display = Gdk.Display.get_default()
    for m in mons:
        lw, lh = logical_size(m)
        lw_i, lh_i = max(1, int(round(lw))), max(1, int(round(lh)))
        cx = max(0, int(round((m["x"] - min_x) * sx)))
        cy = max(0, int(round((m["y"] - min_y) * sy)))
        cw = min(full.get_width() - cx, max(1, int(round(lw * sx))))
        ch = min(full.get_height() - cy, max(1, int(round(lh * sy))))

        sub = full.new_subpixbuf(cx, cy, cw, ch)
        if cw != lw_i or ch != lh_i:
            sub = sub.scale_simple(lw_i, lh_i, GdkPixbuf.InterpType.BILINEAR)

        gdk_mon = None
        for i in range(display.get_n_monitors()):
            gm = display.get_monitor(i)
            geo = gm.get_geometry()
            if geo.x == m["x"] and geo.y == m["y"]:
                gdk_mon = gm
                break

        win = Gtk.Window()
        GtkLayerShell.init_for_window(win)
        if gdk_mon is not None:
            GtkLayerShell.set_monitor(win, gdk_mon)
        GtkLayerShell.set_layer(win, GtkLayerShell.Layer.TOP)
        GtkLayerShell.set_exclusive_zone(win, -1)
        GtkLayerShell.set_keyboard_mode(win, GtkLayerShell.KeyboardMode.NONE)
        GtkLayerShell.set_namespace(win, "pigos-screenshot-freeze")
        for edge in (
            GtkLayerShell.Edge.TOP,
            GtkLayerShell.Edge.BOTTOM,
            GtkLayerShell.Edge.LEFT,
            GtkLayerShell.Edge.RIGHT,
        ):
            GtkLayerShell.set_anchor(win, edge, True)
        win.add(Gtk.Image.new_from_pixbuf(sub))
        win.show_all()

    GLib.unix_signal_add(GLib.PRIORITY_DEFAULT, signal.SIGTERM, Gtk.main_quit)
    Gtk.main()
except Exception:
    sys.exit(0)
PYEOF
    FREEZE_PID=$!
    sleep 0.08

    # 3. Area selection via slurp over the frozen screen
    GEOM=$(slurp -f "%x %y %w %h" -d -b "${BG_COL}aa" -c "${BORDER_COL}ff" -s "${BORDER_COL}33" -w 2 || true)
    kill "$FREEZE_PID" 2>/dev/null || true
    FREEZE_PID=""

    if [ -z "$GEOM" ]; then
        exit 0
    fi

    # 4. Crop directly from the frozen full-screen capture (preserves popups/dropdowns/sidebar)
    python3 - "$TMP_FULL" "$FILE" "$GEOM" <<'PYEOF'
import json, subprocess, sys
from PIL import Image

src_path, out_path, geom_str = sys.argv[1], sys.argv[2], sys.argv[3]
rx, ry, rw, rh = [int(v) for v in geom_str.split()]
if rw <= 0 or rh <= 0:
    sys.exit(1)

im = Image.open(src_path)
try:
    mons = json.loads(subprocess.check_output(["hyprctl", "monitors", "-j"]).decode())
    def logical_size(m):
        lw = m["width"] / m["scale"]
        lh = m["height"] / m["scale"]
        if m.get("transform", 0) in (1, 3, 5, 7):
            lw, lh = lh, lw
        return lw, lh
    min_x = min(m["x"] for m in mons)
    min_y = min(m["y"] for m in mons)
    max_x = max(m["x"] + logical_size(m)[0] for m in mons)
    max_y = max(m["y"] + logical_size(m)[1] for m in mons)
    sx = im.width / max(1.0, (max_x - min_x))
    sy = im.height / max(1.0, (max_y - min_y))
except Exception:
    min_x, min_y, sx, sy = 0, 0, 1.0, 1.0

left = max(0, int(round((rx - min_x) * sx)))
top = max(0, int(round((ry - min_y) * sy)))
right = min(im.width, int(round((rx - min_x + rw) * sx)))
bottom = min(im.height, int(round((ry - min_y + rh) * sy)))
if right > left and bottom > top:
    im.crop((left, top, right, bottom)).save(out_path, "PNG")
PYEOF
fi

if [ -f "$FILE" ]; then
    # 1. Automatically copy to clipboard
    copy_to_clipboard "$FILE"

    # 2. Send rich interactive notification with preview
    if command -v notify-send >/dev/null 2>&1; then
        ACTION=$(notify-send -u normal \
            -i "$FILE" \
            -a "Screenshot" \
            -A "open=🖼️ Open" \
            -A "folder=📁 Show in Folder" \
            -A "delete=🗑️ Delete" \
            "📸 Screenshot Captured" \
            "Saved to Screenshots & copied to clipboard." || true)

        case "$ACTION" in
            "open")
                xdg-open "$FILE" >/dev/null 2>&1 &
                ;;
            "folder")
                xdg-open "$DIR" >/dev/null 2>&1 &
                ;;
            "delete")
                rm -f "$FILE"
                notify-send -u low -t 2000 -a "Screenshot" "Screenshot Deleted" "File removed."
                ;;
        esac
    fi
fi
