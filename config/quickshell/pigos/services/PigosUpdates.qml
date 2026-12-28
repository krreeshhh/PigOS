pragma Singleton

import QtQuick
import Quickshell
import Quickshell.Io

/*
 * PigOS repository configuration & system updater service.
 */
Singleton {
    id: root

    property bool checking: checkProc.running
    property bool updating: applyProc.running
    property bool updateAvailable: false
    property bool offline: false
    property string localCommit: ""
    property string remoteCommit: ""
    property string summary: ""
    property int pkgUpdatesCount: 0
    property string outdatedDesktopPkgs: ""
    property bool _manualCheck: false

    property int progress: 0
    property string statusText: ""
    property var logs: []
    property bool updateFailed: false
    property bool updateSuccess: false
    property bool progressWindowOpen: false
    property bool rollingBack: false
    property bool lastFullUpgrade: false

    function load() {}

    function check(manual = false) {
        if (checkProc.running || applyProc.running) return;
        root._manualCheck = manual;
        checkProc.running = true;
    }

    function openProgressWindow() {
        root.progressWindowOpen = true;
    }

    function closeProgressWindow() {
        root.progressWindowOpen = false;
    }

    function toggleProgressWindow() {
        root.progressWindowOpen = !root.progressWindowOpen;
    }

    function reloadNow() {
        reloadTimer.stop();
        Quickshell.execDetached(["hyprctl", "reload"]);
        Quickshell.reload(true);
    }

    function _handleOutputLine(line, isErr) {
        if (!line || line.trim().length === 0) return;

        if (line.startsWith("[pigos-progress] ")) {
            const rest = line.slice("[pigos-progress] ".length);
            const spaceIdx = rest.indexOf(" ");
            if (spaceIdx > 0) {
                const pct = parseInt(rest.slice(0, spaceIdx), 10);
                const msg = rest.slice(spaceIdx + 1).trim();
                if (!isNaN(pct)) {
                    root.progress = Math.max(0, Math.min(100, pct));
                }
                if (msg.length > 0) {
                    root.statusText = msg;
                }
            }
            return;
        }

        // Interpolate pacman package progress (e.g. "(12/48) upgrading ...")
        const pacMatch = line.match(/^\((\d+)\/(\d+)\)\s+/);
        if (pacMatch) {
            const cur = parseInt(pacMatch[1], 10);
            const tot = parseInt(pacMatch[2], 10);
            if (tot > 0 && cur <= tot) {
                const interp = 35 + Math.round((cur / tot) * 28);
                if (interp > root.progress && root.progress < 65) {
                    root.progress = interp;
                }
            }
        }

        const looksLikeError = isErr || /^(error:|fatal:|warning:|\[pigos-update\]\s*(ERROR|WARNING):)/i.test(line.trim());
        const nextLogs = root.logs.slice(-249);
        nextLogs.push({ text: line, isError: looksLikeError });
        root.logs = nextLogs;
    }

    function applyUpdate(fullUpgrade = false) {
        if (applyProc.running) return;
        reloadTimer.stop();
        root.progress = 2;
        root.statusText = fullUpgrade ? "Starting full system + PigOS update..." : "Starting PigOS update...";
        root.logs = [];
        root.updateFailed = false;
        root.updateSuccess = false;
        root.rollingBack = false;
        root.lastFullUpgrade = fullUpgrade;
        root.progressWindowOpen = true;
        applyProc.command = fullUpgrade
            ? ["pigos-update", "--apply", "--full", "--force", "--progress", "--no-reload"]
            : ["pigos-update", "--apply", "--progress", "--no-reload"];
        applyProc.running = true;
    }

    function rollback() {
        if (applyProc.running) return;
        reloadTimer.stop();
        root.progress = 5;
        root.statusText = "Starting rollback to previous snapshot...";
        root.logs = [];
        root.updateFailed = false;
        root.updateSuccess = false;
        root.rollingBack = true;
        root.progressWindowOpen = true;
        applyProc.command = ["pigos-update", "--rollback", "--progress", "--no-reload"];
        applyProc.running = true;
    }

    Timer {
        id: startupTimer
        interval: 12000
        repeat: false
        running: true
        onTriggered: root.check(false)
    }

    Timer {
        id: periodicTimer
        interval: 30 * 60 * 1000
        repeat: true
        running: true
        onTriggered: root.check(false)
    }

    Process {
        id: checkProc
        command: ["pigos-update", "--check", "--json", "--notify-new"]
        stdout: StdioCollector {
            onStreamFinished: {
                try {
                    const data = JSON.parse(text.trim());
                    root.updateAvailable = !!data.updateAvailable;
                    root.offline = !!data.offline;
                    root.localCommit = data.localCommit || "";
                    root.remoteCommit = data.remoteCommit || "";
                    root.summary = data.summary || "";
                    root.pkgUpdatesCount = data.pkgUpdatesCount || 0;
                    root.outdatedDesktopPkgs = data.outdatedDesktopPkgs || "";
                    if (root._manualCheck) {
                        if (root.offline) {
                            Quickshell.execDetached([
                                "notify-send", "-a", "PigOS Updater", "-i", "network-offline",
                                "PigOS Update Check Failed", "Could not reach GitHub. Check your network connection."
                            ]);
                        } else if (!root.updateAvailable) {
                            const extra = root.outdatedDesktopPkgs
                                ? ` (Outdated packages: ${root.outdatedDesktopPkgs} - RMB Update for full system upgrade)`
                                : "";
                            Quickshell.execDetached([
                                "notify-send", "-a", "PigOS Updater", "-i", "emblem-default",
                                "PigOS is Up to Date", `Current commit: ${root.localCommit || "main"}${extra}`
                            ]);
                        }
                    }
                } catch (e) {
                    console.warn("[PigosUpdates] Failed to parse check JSON:", e);
                }
                root._manualCheck = false;
            }
        }
    }

    Timer {
        id: reloadTimer
        interval: 1500
        repeat: false
        onTriggered: {
            Quickshell.execDetached(["hyprctl", "reload"]);
            Quickshell.reload(true);
        }
    }

    Process {
        id: applyProc
        command: ["pigos-update", "--apply", "--progress", "--no-reload"]
        stdout: SplitParser {
            onRead: data => root._handleOutputLine(data, false)
        }
        stderr: SplitParser {
            onRead: data => root._handleOutputLine(data, true)
        }
        onExited: (exitCode, exitStatus) => {
            if (exitCode === 0) {
                root.progress = 100;
                root.updateSuccess = true;
                root.updateFailed = false;
                if (!root.rollingBack) {
                    root.statusText = "Update complete. Reloading desktop...";
                    root.updateAvailable = false;
                    root.outdatedDesktopPkgs = "";
                    if (root.remoteCommit) root.localCommit = root.remoteCommit;
                } else {
                    root.statusText = "Rollback complete. Reloading desktop...";
                }
                reloadTimer.restart();
            } else {
                root.updateFailed = true;
                root.updateSuccess = false;
                root.statusText = (root.rollingBack ? "Rollback" : "Update") + ` failed (exit code ${exitCode})`;
                root.progressWindowOpen = true;
                Quickshell.execDetached([
                    "notify-send", "-a", "PigOS Updater", "-u", "critical", "-i", "dialog-error",
                    "PigOS Update Failed", `pigos-update exited with status ${exitCode}. Check the updater window or run pigos-update --rollback.`
                ]);
            }
        }
    }
}
