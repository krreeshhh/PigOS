#!/usr/bin/env python3
"""
Web App Manager for Desktop
Creates and removes standalone Web Applications (PWAs) that run via browser --app mode,
complete with auto-fetched high-res icons and desktop category integration.
"""

import os
import sys
import re
import urllib.request
import urllib.parse
import subprocess
import glob

ICONS_DIR = os.path.expanduser("~/.local/share/icons/webapps")
DESKTOP_DIR = os.path.expanduser("~/.local/share/applications")
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
RASI_THEME = os.path.join(SCRIPT_DIR, "launcher.rasi")

os.makedirs(ICONS_DIR, exist_ok=True)
os.makedirs(DESKTOP_DIR, exist_ok=True)

def find_browser_cmd():
    for cmd in ["brave-origin", "brave", "brave-browser", "chromium", "google-chrome-stable", "google-chrome", "firefox"]:
        path = subprocess.run(["which", cmd], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True).stdout.strip()
        if path:
            return cmd
    return "brave-origin"

def sanitize_id(name):
    return re.sub(r'[^a-zA-Z0-9_-]', '_', name.lower().strip())

def extract_domain(url):
    if not url.startswith("http://") and not url.startswith("https://"):
        url = "https://" + url
    parsed = urllib.parse.urlparse(url)
    return parsed.netloc or parsed.path.split('/')[0]

def download_icon(target_url, app_id):
    import io
    from PIL import Image

    if not target_url.startswith("http://") and not target_url.startswith("https://"):
        target_url = "https://" + target_url
        
    parsed = urllib.parse.urlparse(target_url)
    domain = parsed.netloc or parsed.path.split("/")[0]
    base_url = f"{parsed.scheme}://{domain}"
    icon_path = os.path.join(ICONS_DIR, f"{app_id}.png")
    
    candidates = []
    
    # 1. Google High-Res Favicon V2 API (128px)
    candidates.append(f"https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url={urllib.parse.quote(target_url)}&size=128")
    
    # 2. Scrape website HTML for apple-touch-icon (high-res retina icon) and standard icons
    try:
        req = urllib.request.Request(
            target_url,
            headers={"User-Agent": "Mozilla/5.0 (X11; Linux x86_64; rv:120.0) Gecko/20100101 Firefox/120.0"}
        )
        with urllib.request.urlopen(req, timeout=3) as resp:
            html = resp.read().decode("utf-8", errors="ignore")
            
            # Extract apple-touch-icon (highest resolution 180x180+)
            touch_icons = re.findall(r"<link[^>]+rel=[\x27\"]apple-touch-icon[\x27\"][^>]+href=[\x27\"]([^\x27\"]+)[\x27\"]", html, re.I)
            touch_icons += re.findall(r"<link[^>]+href=[\x27\"]([^\x27\"]+)[\x27\"][^>]+rel=[\x27\"]apple-touch-icon[\x27\"]", html, re.I)
            for t in touch_icons:
                candidates.insert(0, urllib.parse.urljoin(target_url, t))
                
            # Extract manifest or standard icons
            std_icons = re.findall(r"<link[^>]+rel=[\x27\"](?:shortcut )?icon[\x27\"][^>]+href=[\x27\"]([^\x27\"]+)[\x27\"]", html, re.I)
            std_icons += re.findall(r"<link[^>]+href=[\x27\"]([^\x27\"]+)[\x27\"][^>]+rel=[\x27\"](?:shortcut )?icon[\x27\"]", html, re.I)
            for s in std_icons:
                candidates.append(urllib.parse.urljoin(target_url, s))
    except Exception:
        pass
        
    # 3. DuckDuckGo and Root favicon fallbacks
    candidates.append(f"https://icons.duckduckgo.com/ip3/{domain}.ico")
    candidates.append(f"{base_url}/favicon.ico")
    
    for u in candidates:
        try:
            req = urllib.request.Request(
                u,
                headers={"User-Agent": "Mozilla/5.0 (X11; Linux x86_64)"}
            )
            with urllib.request.urlopen(req, timeout=4) as resp:
                data = resp.read()
                if len(data) > 150:
                    img = Image.open(io.BytesIO(data))
                    # Convert any format (WebP, ICO, JPEG, GIF) to standard 32-bit RGBA PNG
                    rgba_img = img.convert("RGBA")
                    # If tiny (less than 48px), keep it clean; if large, resize gracefully
                    if rgba_img.width > 256 or rgba_img.height > 256:
                        rgba_img = rgba_img.resize((128, 128), Image.Resampling.LANCZOS)
                    rgba_img.save(icon_path, "PNG")
                    return icon_path
        except Exception:
            continue
            
    return "web-browser"

def auto_detect_category(name, url):
    """
    Automatically infers the most appropriate category
    based on app name, URL domain, and service signatures.
    """
    text = f"{name} {url}".lower()
    
    # 1. AI & Utilities
    if any(k in text for k in [
        "chatgpt", "openai", "claude.ai", "anthropic", "perplexity", "deepseek", "gemini.google",
        "copilot.microsoft", "translate.google", "deepl", "wolframalpha", "speedtest",
        "maps.google", "google.com/maps", "calculator", "weather", "convert", "tool", "ai"
    ]):
        return "Utilities"
        
    # 2. Music & Audio
    if any(k in text for k in [
        "spotify", "soundcloud", "music.youtube", "apple.com/music", "deezer", "bandcamp",
        "tidal.com", "mixcloud", "pandora.com", "audiomack", "radio", "podcast", "music",
        "audio", "beatport", "last.fm", "song"
    ]):
        return "Music & Audio"
        
    # 3. Development
    if any(k in text for k in [
        "github", "gitlab", "bitbucket", "stackoverflow", "stackexchange", "codesandbox",
        "replit", "leetcode", "hackerrank", "codepen", "vercel", "netlify", "supabase",
        "cloudflare", "aws.amazon", "console.cloud.google", "portal.azure", "huggingface",
        "dev.to", "npmjs", "pypi", "crates.io", "docker", "postman", "swagger", "sentry",
        "localhost", "127.0.0.1", "code", "dev", "git", "api", "ide", "repository"
    ]):
        return "Development"
        
    # 4. Graphics & Media / Video
    if any(k in text for k in [
        "youtube", "youtu.be", "netflix", "twitch", "primevideo", "hulu", "disneyplus",
        "vimeo", "crunchyroll", "figma", "canva", "photopea", "dribbble", "behance",
        "artstation", "pixiv", "midjourney", "pinterest", "imgur", "unsplash", "video",
        "stream", "movie", "watch", "anime", "design", "drawing", "photo", "art", "cinema"
    ]):
        return "Graphics & Media"
        
    # 5. Office & Docs / Productivity
    if any(k in text for k in [
        "notion", "docs.google", "sheets.google", "slides.google", "drive.google",
        "office.com", "office365", "overleaf", "miro.com", "trello", "asana", "clickup",
        "jira", "atlassian", "confluence", "linear.app", "obsidian", "keep.google",
        "evernote", "todoist", "calendar.google", "airtable", "coda.io", "document",
        "spreadsheet", "workspace", "notes", "wiki", "pdf", "docs"
    ]):
        return "Office & Docs"
        
    # 6. Messaging & Social
    if any(k in text for k in [
        "discord", "telegram", "t.me", "web.whatsapp", "whatsapp", "slack", "signal",
        "messenger", "teams.microsoft", "matrix", "element.io", "twitter", "x.com",
        "mastodon", "threads.net", "reddit", "instagram", "facebook", "linkedin",
        "gmail", "mail.google", "outlook", "proton.me", "protonmail", "chat", "message",
        "inbox", "social"
    ]):
        return "Messaging"
        
    # Fallback to Browser category
    return "Browser"

def create_webapp(name, url, category=None, custom_icon=None):
    if not url.startswith("http://") and not url.startswith("https://"):
        url = "https://" + url
        
    app_id = sanitize_id(name)
    domain = extract_domain(url)
    
    if not category or category == "auto":
        category = auto_detect_category(name, url)
    
    if custom_icon and os.path.exists(custom_icon):
        icon_path = custom_icon
    else:
        icon_path = download_icon(url, app_id)
        
    browser_bin = find_browser_cmd()
    
    cat_map = {
        "Development": "Development;IDE;TextEditor;",
        "Browser": "Network;WebBrowser;",
        "Music & Audio": "AudioVideo;Audio;Music;Player;",
        "Messaging": "Network;Chat;InstantMessaging;",
        "Graphics & Media": "Graphics;2DGraphics;Viewer;",
        "Games": "Game;",
        "Office & Docs": "Office;",
        "Utilities": "Utility;",
        "System & Settings": "System;Settings;"
    }
    xdg_cat = cat_map.get(category, "Network;WebBrowser;Utility;")
    
    if "firefox" in browser_bin:
        exec_cmd = f"{browser_bin} --new-window {url}"
    else:
        exec_cmd = f"{browser_bin} --app={url}"
        
    desktop_content = f"""[Desktop Entry]
Version=1.0
Type=Application
Name={name}
Comment={name} (Web Application)
Exec={exec_cmd}
Icon={icon_path}
Terminal=false
StartupWMClass={domain}
Categories={xdg_cat}
X-WebApp=true
X-WebApp-URL={url}
X-WebApp-Category={category}
"""
    desktop_file = os.path.join(DESKTOP_DIR, f"webapp-{app_id}.desktop")
    with open(desktop_file, "w", encoding="utf-8") as f:
        f.write(desktop_content)
        
    try:
        subprocess.Popen([
            "notify-send",
            "Web App Installed",
            f"{name} is now ready in your launcher",
            "-i", icon_path
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except Exception:
        pass
        
    return desktop_file

def list_webapps():
    webapps = []
    for f in glob.glob(os.path.join(DESKTOP_DIR, "webapp-*.desktop")):
        name, icon, url, cat = "", "", "", ""
        is_hidden = False
        try:
            with open(f, "r", encoding="utf-8", errors="ignore") as file:
                for line in file:
                    line = line.strip()
                    if line.startswith("Name="):
                        name = line.split("=", 1)[1]
                    elif line.startswith("Icon="):
                        icon = line.split("=", 1)[1]
                    elif line.startswith("X-WebApp-URL="):
                        url = line.split("=", 1)[1]
                    elif line.startswith("X-WebApp-Category="):
                        cat = line.split("=", 1)[1]
                    elif line in ("Hidden=true", "NoDisplay=true"):
                        is_hidden = True
            if is_hidden:
                continue
            if name and url:
                webapps.append({
                    "name": name,
                    "icon": icon or "web-browser",
                    "file": f,
                    "url": url,
                    "category": cat
                })
        except Exception:
            continue
    webapps.sort(key=lambda x: x["name"].lower())
    return webapps

def remove_webapp_file(desktop_path):
    try:
        base_name = os.path.basename(desktop_path)
        app_id = os.path.splitext(base_name)[0].replace("webapp-", "")
        icon_path = os.path.join(ICONS_DIR, f"{app_id}.png")
        if os.path.exists(desktop_path):
            os.remove(desktop_path)
        if os.path.exists(icon_path):
            os.remove(icon_path)

        # If a system-wide default .desktop exists in /usr/share/applications,
        # mask it per XDG Desktop Entry spec so it disappears from launchers.
        sys_desktop = os.path.join("/usr/share/applications", base_name)
        if os.path.exists(sys_desktop):
            with open(desktop_path, "w", encoding="utf-8") as f:
                f.write(
                    "[Desktop Entry]\n"
                    "Version=1.0\n"
                    "Type=Application\n"
                    f"Name={app_id}\n"
                    "Hidden=true\n"
                    "NoDisplay=true\n"
                )

        try:
            subprocess.run(
                ["update-desktop-database", DESKTOP_DIR],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                timeout=3
            )
        except Exception:
            pass

        try:
            subprocess.Popen([
                "notify-send",
                "Web App Removed",
                f"Removed web app {app_id}",
                "-i", "user-trash-symbolic"
            ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except Exception:
            pass
        return True
    except Exception:
        return False

def prompt_rofi(prompt, placeholder=""):
    cmd = [
        "rofi",
        "-dmenu",
        "-i",
        "-p", prompt,
        "-theme", RASI_THEME
    ]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    out, _ = p.communicate(input=placeholder)
    if p.returncode != 0 or not out.strip():
        return None
    return out.strip()


def prompt_quickshell(title="Create Web App", prompt="", placeholder="", default_value="", icon="󰖟"):
    """
    Shows native Quickshell PromptDialog if Quickshell is active.
    Falls back gracefully to Rofi.
    """
    import time
    rundir = f"/run/user/{os.getuid()}/quickshell-prompts"
    os.makedirs(rundir, exist_ok=True)
    os.chmod(rundir, 0o700)

    is_qs_running = False
    try:
        res = subprocess.run(["pgrep", "-u", str(os.getuid()), "-x", "quickshell"], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        is_qs_running = res.returncode == 0
    except Exception:
        pass

    if is_qs_running:
        fifo_path = os.path.join(rundir, f"webapp_{os.getpid()}_{int(time.time()*1000)}.fifo")
        try:
            if os.path.exists(fifo_path):
                os.remove(fifo_path)
            os.mkfifo(fifo_path, 0o600)

            # Trigger quickshell IPC promptInput
            ipc_cmd = [
                "quickshell", "ipc", "-p", os.path.expanduser("~/.config/quickshell"),
                "call", "shell", "promptInput",
                fifo_path, title, prompt, placeholder, default_value, icon
            ]
            subprocess.Popen(ipc_cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

            # Read result from FIFO
            with open(fifo_path, "r", encoding="utf-8") as f:
                val = f.read().strip()

            try:
                os.remove(fifo_path)
            except Exception:
                pass

            if val:
                return val
            return None
        except Exception:
            if os.path.exists(fifo_path):
                try: os.remove(fifo_path)
                except Exception: pass

    # Fallback to Rofi
    return prompt_rofi(prompt or title, placeholder=default_value or placeholder)


def launch_gtk_manager():
    """
    Native GTK4 + Libadwaita Web App Manager window for creating and removing PWAs.
    """
    import threading
    import gi
    gi.require_version("Gtk", "4.0")
    gi.require_version("Adw", "1")
    from gi.repository import Gtk, Adw, GLib, Gio

    categories = [
        "Auto-detect",
        "Utilities",
        "Development",
        "Graphics & Media",
        "Office & Docs",
        "Music & Audio",
        "Messaging",
        "Browser",
        "Games",
        "System & Settings",
    ]

    class WebAppWindow(Adw.ApplicationWindow):
        def __init__(self, app):
            super().__init__(application=app, title="Web App Manager")
            self.set_default_size(520, 620)

            self.toast_overlay = Adw.ToastOverlay()
            self.set_content(self.toast_overlay)

            toolbar_view = Adw.ToolbarView()
            self.toast_overlay.set_child(toolbar_view)

            header = Adw.HeaderBar()
            toolbar_view.add_top_bar(header)

            scroll = Gtk.ScrolledWindow()
            scroll.set_policy(Gtk.PolicyType.NEVER, Gtk.PolicyType.AUTOMATIC)
            toolbar_view.set_content(scroll)

            clamp = Adw.Clamp()
            clamp.set_maximum_size(520)
            clamp.set_margin_top(16)
            clamp.set_margin_bottom(24)
            clamp.set_margin_start(16)
            clamp.set_margin_end(16)
            scroll.set_child(clamp)

            main_box = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=20)
            clamp.set_child(main_box)

            # --- Create New Web App ---
            create_group = Adw.PreferencesGroup(
                title="Create New Web App",
                description="Turn any website into a standalone desktop app."
            )
            main_box.append(create_group)

            self.name_row = Adw.EntryRow(title="App Name")
            create_group.add(self.name_row)

            self.url_row = Adw.EntryRow(title="Website URL")
            self.url_row.set_text("https://")
            create_group.add(self.url_row)

            cat_model = Gtk.StringList.new(categories)
            self.cat_row = Adw.ComboRow(title="Category", model=cat_model)
            self.cat_row.set_selected(0)
            create_group.add(self.cat_row)

            btn_box = Gtk.Box(orientation=Gtk.Orientation.HORIZONTAL, spacing=10)
            btn_box.set_halign(Gtk.Align.END)
            btn_box.set_margin_top(4)

            self.spinner = Gtk.Spinner()
            btn_box.append(self.spinner)

            self.create_btn = Gtk.Button(label="Create Web App")
            self.create_btn.add_css_class("suggested-action")
            self.create_btn.add_css_class("pill")
            self.create_btn.connect("clicked", self.on_create_clicked)
            btn_box.append(self.create_btn)
            main_box.append(btn_box)

            self.url_row.connect("entry-activated", lambda *_: self.on_create_clicked(None))
            self.name_row.connect("entry-activated", lambda *_: self.url_row.grab_focus())

            # --- Installed Web Apps ---
            self.list_group = Adw.PreferencesGroup(
                title="Installed Web Apps",
                description="Manage existing standalone web applications."
            )
            main_box.append(self.list_group)
            self.app_rows = []
            self.refresh_list()

        def show_toast(self, msg):
            self.toast_overlay.add_toast(Adw.Toast.new(msg))

        def refresh_list(self):
            for r in self.app_rows:
                self.list_group.remove(r)
            self.app_rows.clear()

            webapps = list_webapps()
            if not webapps:
                empty_row = Adw.ActionRow(
                    title="No Web Apps Installed",
                    subtitle="Create one above to add it to your launcher."
                )
                self.list_group.add(empty_row)
                self.app_rows.append(empty_row)
                return

            for wa in webapps:
                row = Adw.ActionRow(
                    title=GLib.markup_escape_text(wa["name"]),
                    subtitle=GLib.markup_escape_text(f"{wa['url']}  •  {wa['category'] or 'Web'}")
                )
                if wa["icon"] and os.path.exists(wa["icon"]):
                    img = Gtk.Image.new_from_file(wa["icon"])
                else:
                    img = Gtk.Image.new_from_icon_name("applications-internet")
                img.set_pixel_size(32)
                row.add_prefix(img)

                del_btn = Gtk.Button(icon_name="user-trash-symbolic")
                del_btn.add_css_class("flat")
                del_btn.add_css_class("destructive-action")
                del_btn.set_valign(Gtk.Align.CENTER)
                del_btn.set_tooltip_text(f"Remove {wa['name']}")
                del_btn.connect("clicked", self.on_delete_clicked, wa)
                row.add_suffix(del_btn)

                self.list_group.add(row)
                self.app_rows.append(row)

        def on_delete_clicked(self, _btn, wa):
            if remove_webapp_file(wa["file"]):
                self.show_toast(f"Removed {wa['name']}")
                self.refresh_list()
            else:
                self.show_toast(f"Failed to remove {wa['name']}")

        def on_create_clicked(self, _btn):
            name = self.name_row.get_text().strip()
            url = self.url_row.get_text().strip()
            if not name:
                self.show_toast("Please enter an app name.")
                self.name_row.grab_focus()
                return
            if not url or url in ("http://", "https://"):
                self.show_toast("Please enter a valid URL.")
                self.url_row.grab_focus()
                return

            idx = self.cat_row.get_selected()
            cat_val = categories[idx] if idx < len(categories) else "Auto-detect"
            cat = None if cat_val == "Auto-detect" else cat_val

            self.create_btn.set_sensitive(False)
            self.spinner.start()

            def worker():
                try:
                    create_webapp(name, url, category=cat)
                    GLib.idle_add(on_done, True, "")
                except Exception as exc:
                    GLib.idle_add(on_done, False, str(exc))

            def on_done(ok, err):
                self.spinner.stop()
                self.create_btn.set_sensitive(True)
                if ok:
                    self.name_row.set_text("")
                    self.url_row.set_text("https://")
                    self.cat_row.set_selected(0)
                    self.show_toast(f"Created {name}")
                    self.refresh_list()
                else:
                    self.show_toast(f"Error: {err}")
                return False

            threading.Thread(target=worker, daemon=True).start()

    app = Adw.Application(application_id="dev.pigos.WebAppManager", flags=Gio.ApplicationFlags.FLAGS_NONE)
    app.connect("activate", lambda a: WebAppWindow(a).present())
    app.run([])


def launch_quickshell_popup():
    """
    Opens the native Quickshell WebAppManagerPopup if qs is running.
    Returns True if IPC succeeded, False otherwise.
    """
    try:
        res = subprocess.run(["pgrep", "-u", str(os.getuid()), "-x", "qs"], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        if res.returncode == 0:
            ipc = subprocess.run(
                ["qs", "-p", os.path.expanduser("~/.config/quickshell/pigos"), "ipc", "call", "webappManager", "open"],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                timeout=3
            )
            if ipc.returncode == 0:
                return True
    except Exception:
        pass
    return False


def interactive_add_webapp():
    """
    Opens the native Quickshell Web App Manager popup (or GTK4 fallback).
    """
    if not launch_quickshell_popup():
        launch_gtk_manager()


def interactive_remove_webapp():
    """
    Opens the native Quickshell Web App Manager popup (or GTK4 fallback).
    """
    if not launch_quickshell_popup():
        launch_gtk_manager()

if __name__ == "__main__":
    if len(sys.argv) > 1:
        action = sys.argv[1]
        if action == "add" and len(sys.argv) >= 4:
            name = sys.argv[2]
            url = sys.argv[3]
            cat = sys.argv[4] if len(sys.argv) > 4 else "Browser"
            f = create_webapp(name, url, cat)
            print(f"Created webapp: {f}")
        elif action == "remove":
            if len(sys.argv) >= 3:
                name = sys.argv[2]
                res = remove_webapp_file(os.path.join(DESKTOP_DIR, f"webapp-{sanitize_id(name)}.desktop"))
                print("Removed" if res else "Not found")
            else:
                interactive_remove_webapp()
        elif action == "list":
            for app in list_webapps():
                print(f"{app['name']} -> {app['url']} [{app['category']}]")
        elif action == "interactive":
            interactive_add_webapp()
    else:
        interactive_add_webapp()
