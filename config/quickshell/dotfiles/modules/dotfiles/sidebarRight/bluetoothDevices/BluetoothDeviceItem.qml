import qs.modules.common
import qs.modules.common.functions
import qs.modules.common.widgets
import qs.services
import QtQuick
import QtQuick.Layouts
import Quickshell
import Quickshell.Io
import Quickshell.Bluetooth

DialogListItem {
    id: root
    required property var device
    property bool expanded: false
    property bool busy: false
    pointingHandCursor: !expanded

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

    onClicked: expanded = !expanded
    altAction: () => expanded = !expanded
    
    component ActionButton: DialogButton {
        colBackground: Appearance.colors.colPrimary
        colBackgroundHover: Appearance.colors.colPrimaryHover
        colRipple: Appearance.colors.colPrimaryActive
        colText: Appearance.colors.colOnPrimary
    }

    contentItem: ColumnLayout {
        anchors {
            fill: parent
            topMargin: root.verticalPadding
            leftMargin: root.horizontalPadding
            rightMargin: root.horizontalPadding
        }
        spacing: 0

        RowLayout {
            // Name
            spacing: 10

            MaterialSymbol {
                iconSize: Appearance.font.pixelSize.larger
                text: Icons.getBluetoothDeviceMaterialSymbol(root.device?.icon || "")
                color: Appearance.colors.colOnSurfaceVariant
            }

            ColumnLayout {
                spacing: 2
                Layout.fillWidth: true
                StyledText {
                    Layout.fillWidth: true
                    color: Appearance.colors.colOnSurfaceVariant
                    elide: Text.ElideRight
                    text: root.device?.name || Translation.tr("Unknown device")
                    textFormat: Text.PlainText
                }
                StyledText {
                    visible: (root.device?.connected || root.device?.paired) ?? false
                    Layout.fillWidth: true
                    font.pixelSize: Appearance.font.pixelSize.smaller
                    color: Appearance.colors.colSubtext
                    elide: Text.ElideRight
                    text: {
                        if (!root.device?.paired) return "";
                        let statusText = root.device?.connected ? Translation.tr("Connected") : Translation.tr("Paired");
                        if (!root.device?.batteryAvailable) return statusText;
                        statusText += ` • ${Math.round(root.device?.battery * 100)}%`;
                        return statusText;
                    }
                }
            }

            MaterialSymbol {
                text: "keyboard_arrow_down"
                iconSize: Appearance.font.pixelSize.larger
                color: Appearance.colors.colOnLayer3
                rotation: root.expanded ? 180 : 0
                Behavior on rotation {
                    animation: Appearance.animation.elementMoveFast.numberAnimation.createObject(this)
                }
            }
        }

        RowLayout {
            visible: root.expanded
            Layout.topMargin: 8
            Item {
                Layout.fillWidth: true
            }
            ActionButton {
                readonly property bool p: root.device?.paired ?? false
                colBackground: p ? Appearance.colors.colError : ColorUtils.transparentize(Appearance.colors.colLayer3, 1)
                colBackgroundHover: p ? Appearance.colors.colErrorHover : ColorUtils.transparentize(Appearance.colors.colLayer3, 1)
                colRipple: p ? Appearance.colors.colErrorActive : Appearance.colors.colLayer3Hover
                colText: p ? Appearance.colors.colOnError : Appearance.colors.colPrimary

                buttonText: p ? Translation.tr("Forget") : Translation.tr("Always connect")
                onClicked: {
                    if (root.device?.paired) {
                        root.device?.forget();
                    } else {
                        root.device?.pair();
                        if (root.device?.address) {
                            Quickshell.execDetached(["bluetoothctl", "trust", root.device.address]);
                        }
                    }
                }
            }
            ActionButton {
                enabled: !root.busy
                buttonText: root.busy ? (root.device?.connected ? Translation.tr("Disconnecting…") : Translation.tr("Connecting…")) : (root.device?.connected ? Translation.tr("Disconnect") : Translation.tr("Connect"))

                onClicked: {
                    if (root.device?.connected) {
                        root.device.disconnect();
                    } else {
                        if (Bluetooth.defaultAdapter) {
                            Bluetooth.defaultAdapter.discovering = false;
                            Bluetooth.defaultAdapter.pairable = true;
                        }
                        if (root.device?.address) {
                            const mac = root.device.address;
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
                        } else {
                            root.device.connect();
                        }
                    }
                }
            }
        }
        Item {
            Layout.fillHeight: true
        }
    }
}
