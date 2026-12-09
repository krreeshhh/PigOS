import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import Quickshell
import Quickshell.Io
import Quickshell.Bluetooth
import qs
import qs.services
import qs.services.network
import qs.modules.common
import qs.modules.common.widgets
import qs.modules.waffle.looks
import qs.modules.waffle.actionCenter

ExpandableChoiceButton {
    id: root
    required property BluetoothDevice device
    property bool busy: false

    Process {
        id: connectProc
        onExited: (exitCode, exitStatus) => {
            root.busy = false;
            if (exitCode !== 0 && !(root.device?.connected ?? false)) {
                const name = root.device?.name || root.device?.address || "device";
                Quickshell.execDetached(["notify-send", "-a", "Bluetooth", "-u", "normal", "-i", "bluetooth-error", "Bluetooth Connection Failed", `Could not connect to ${name}. Make sure it is powered on or in pairing mode.`]);
            }
        }
    }

    contentItem: RowLayout {
        id: contentItem
        spacing: 20

        // Device icon
        FluentIcon {
            Layout.topMargin: 4
            Layout.bottomMargin: 4
            Layout.alignment: Qt.AlignTop
            icon: WIcons.bluetoothDeviceIcon(root?.device)
            implicitSize: 18
        }

        ColumnLayout {
            Layout.topMargin: 4
            Layout.bottomMargin: 4
            Layout.alignment: Qt.AlignTop
            Layout.fillWidth: true
            spacing: 0

            WText {
                // Network name
                Layout.fillWidth: true
                elide: Text.ElideRight
                font.pixelSize: Looks.font.pixelSize.large
                text: root.device?.name || Translation.tr("Unknown device")
                textFormat: Text.PlainText
            }
            WText { // Status
                id: statusText
                Layout.fillWidth: true
                elide: Text.ElideRight
                font.pixelSize: Looks.font.pixelSize.large
                color: Looks.colors.subfg
                visible: root.device?.connected || root.expanded
                Behavior on opacity {
                    animation: Looks.transition.opacity.createObject(this)
                }
                text: {
                    if (root.busy)
                        return root.device?.connected ? Translation.tr("Disconnecting…") : Translation.tr("Connecting…");
                    if (!root.device?.paired)
                        return Translation.tr("Not connected");
                    let statusText = root.device?.connected ? Translation.tr("Connected") : Translation.tr("Paired");
                    if (!root.device?.batteryAvailable)
                        return statusText;
                    statusText += ` • ${Math.round(root.device?.battery * 100)}%`;
                    return statusText;
                }
            }

            WButton {
                Layout.alignment: Qt.AlignRight
                horizontalAlignment: Text.AlignHCenter
                visible: root.expanded
                enabled: !root.busy
                checked: !(root.device?.connected ?? false)
                colBackground: Looks.colors.bg2
                colBackgroundHover: Looks.colors.bg2Hover
                colBackgroundActive: Looks.colors.bg2Active
                implicitHeight: 30
                implicitWidth: 148
                text: root.busy ? (root.device?.connected ? Translation.tr("Disconnecting…") : Translation.tr("Connecting…")) : (root.device?.connected ? Translation.tr("Disconnect") : Translation.tr("Connect"))

                onClicked: {
                    const mac = root.device?.address;
                    if (!mac) return;
                    if (root.device?.connected) {
                        root.device.disconnect();
                    } else {
                        if (Bluetooth.defaultAdapter) {
                            Bluetooth.defaultAdapter.discovering = false;
                            Bluetooth.defaultAdapter.pairable = true;
                        }
                        root.busy = true;
                        const script = [
                            "rfkill unblock bluetooth 2>/dev/null || true",
                            "bluetoothctl power on >/dev/null 2>&1 || true",
                            "bluetoothctl pairable on >/dev/null 2>&1 || true",
                            "sleep 0.3",
                            "paired=$(bluetoothctl info \"$1\" 2>/dev/null | grep -q 'Paired: yes' && echo yes || echo no)",
                            "if [ \"$paired\" = no ]; then bluetoothctl --timeout 15 --agent NoInputNoOutput pair \"$1\" >/dev/null 2>&1 || true; fi",
                            "bluetoothctl trust \"$1\" >/dev/null 2>&1 || true",
                            "bluetoothctl connect \"$1\" || { sleep 1; bluetoothctl connect \"$1\"; }"
                        ].join("; ");
                        connectProc.command = ["bash", "-c", script, "qs-bt-connect", mac];
                        connectProc.running = true;
                    }
                }
            }
        }
    }
}
