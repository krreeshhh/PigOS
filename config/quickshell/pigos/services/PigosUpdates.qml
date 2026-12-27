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
    property bool _manualCheck: false

    function load() {}

    function check(manual = false) {
        if (checkProc.running || applyProc.running) return;
        root._manualCheck = manual;
        checkProc.running = true;
    }

    function applyUpdate(force = false) {
        if (applyProc.running) return;
        applyProc.command = force
            ? ["pigos-update", "--apply", "--force", "--no-reload"]
            : ["pigos-update", "--apply", "--no-reload"];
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
                    if (root._manualCheck) {
                        if (root.offline) {
                            Quickshell.execDetached([
                                "notify-send", "-a", "PigOS Updater", "-i", "network-offline",
                                "PigOS Update Check Failed", "Could not reach GitHub. Check your network connection."
                            ]);
                        } else if (!root.updateAvailable) {
                            Quickshell.execDetached([
                                "notify-send", "-a", "PigOS Updater", "-i", "emblem-default",
                                "PigOS is Up to Date", `Current version: ${root.localCommit || "main"}`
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

    Process {
        id: applyProc
        command: ["pigos-update", "--apply", "--no-reload"]
        onExited: (exitCode, exitStatus) => {
            if (exitCode === 0) {
                root.updateAvailable = false;
                if (root.remoteCommit) root.localCommit = root.remoteCommit;
                Quickshell.execDetached(["hyprctl", "reload"]);
                Quickshell.reload(true);
            } else {
                Quickshell.execDetached([
                    "notify-send", "-a", "PigOS Updater", "-u", "critical", "-i", "dialog-error",
                    "PigOS Update Failed", `pigos-update exited with status ${exitCode}. Run pigos-update in a terminal to see details.`
                ]);
            }
        }
    }
}
