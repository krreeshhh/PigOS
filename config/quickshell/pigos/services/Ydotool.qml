pragma Singleton

import qs.modules.common
import Quickshell
import Quickshell.Io

Singleton {
    id: root
    property int shiftMode: 0 // 0: off, 1: on, 2: lock
    property list<int> shiftKeys: [42, 54] // Keycodes for Shift keys (left and right)
    property list<int> altKeys: [56, 100] // Keycodes for Alt keys (left and right)
    property list<int> ctrlKeys: [29, 97] // Keycodes for Ctrl keys (left and right)
    property var _commandQueue: []
    property bool _busy: false
    property bool _triedStartDaemon: false

    function _enqueue(args) {
        if (!args || args.length === 0) return;
        _commandQueue.push(args);
        if (!_busy) {
            _drainNext();
        }
    }

    function _drainNext() {
        if (_commandQueue.length === 0) {
            _busy = false;
            return;
        }
        _busy = true;
        runner.command = _commandQueue.shift();
        runner.running = true;
    }

    Process {
        id: runner
        onExited: (exitCode, exitStatus) => {
            if (exitCode !== 0 && !root._triedStartDaemon) {
                root._triedStartDaemon = true;
                Quickshell.execDetached(["systemctl", "--user", "start", "ydotool.service"]);
            }
            root._drainNext();
        }
    }

    function releaseAllKeys() {
        _commandQueue = [];
        const keycodes = Array.from(Array(249).keys());
        _enqueue([
            "ydotool",
            "key", "--key-delay", "0",
            ...keycodes.map(keycode => `${keycode}:0`)
        ]);
        root.shiftMode = 0; // Reset shift mode
    }

    function releaseShiftKeys() {
        _enqueue([
            "ydotool",
            "key", "--key-delay", "0",
            ...root.shiftKeys.map(keycode => `${keycode}:0`)
        ]);
        root.shiftMode = 0; // Reset shift mode
    }

    function press(keycode) {
        if (keycode === undefined || keycode === null) return;
        _enqueue([
            "ydotool",
            "key", "--key-delay", "0",
            `${keycode}:1`
        ]);
    }

    function release(keycode) {
        if (keycode === undefined || keycode === null) return;
        _enqueue([
            "ydotool",
            "key", "--key-delay", "0",
            `${keycode}:0`
        ]);
    }
}
