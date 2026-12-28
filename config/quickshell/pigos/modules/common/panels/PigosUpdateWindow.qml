import qs.services
import qs.modules.common
import qs.modules.common.widgets
import QtQuick
import QtQuick.Layouts
import Quickshell
import Quickshell.Wayland

PanelWindow {
    id: root
    visible: PigosUpdates.progressWindowOpen

    anchors {
        top: true
        right: true
    }
    margins {
        top: Appearance.sizes.barHeight + 12
        right: Appearance.sizes.hyprlandGapsOut + 8
    }
    implicitWidth: 460
    implicitHeight: card.implicitHeight + Appearance.sizes.elevationMargin * 2
    exclusiveZone: 0
    color: "transparent"

    WlrLayershell.layer: WlrLayer.Overlay
    WlrLayershell.keyboardFocus: PigosUpdates.progressWindowOpen ? WlrKeyboardFocus.OnDemand : WlrKeyboardFocus.None
    WlrLayershell.namespace: "quickshell:pigosUpdate"

    StyledRectangularShadow {
        target: card
    }

    Rectangle {
        id: card
        anchors.centerIn: parent
        width: 444
        implicitHeight: Math.min(440, mainLayout.implicitHeight + 32)
        radius: Appearance.rounding.large
        color: Appearance.colors.colLayer0
        border.color: PigosUpdates.updateFailed
            ? Appearance.colors.colError
            : Appearance.colors.colOutlineVariant
        border.width: 1
        clip: true

        Keys.onEscapePressed: PigosUpdates.closeProgressWindow()

        ColumnLayout {
            id: mainLayout
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.top: parent.top
            anchors.margins: 16
            spacing: 12

            // Header
            RowLayout {
                Layout.fillWidth: true
                spacing: 10

                Rectangle {
                    width: 36
                    height: 36
                    radius: Appearance.rounding.normal
                    color: PigosUpdates.updateFailed
                        ? Appearance.colors.colErrorContainer
                        : Appearance.colors.colPrimaryContainer

                    MaterialSymbol {
                        anchors.centerIn: parent
                        iconSize: 20
                        text: PigosUpdates.updateFailed
                            ? "error"
                            : (PigosUpdates.updateSuccess ? "check_circle" : "system_update_alt")
                        color: PigosUpdates.updateFailed
                            ? Appearance.colors.colOnErrorContainer
                            : Appearance.colors.colOnPrimaryContainer
                    }
                }

                ColumnLayout {
                    Layout.fillWidth: true
                    spacing: 2

                    StyledText {
                        Layout.fillWidth: true
                        text: PigosUpdates.rollingBack
                            ? Translation.tr("PigOS Rollback")
                            : Translation.tr("PigOS Updater")
                        font.pixelSize: Appearance.font.pixelSize.normal
                        font.weight: Font.DemiBold
                        color: Appearance.colors.colOnLayer0
                        elide: Text.ElideRight
                    }

                    StyledText {
                        Layout.fillWidth: true
                        text: PigosUpdates.statusText || (PigosUpdates.updating ? Translation.tr("Updating...") : Translation.tr("Ready"))
                        font.pixelSize: Appearance.font.pixelSize.smaller
                        color: PigosUpdates.updateFailed
                            ? Appearance.colors.colError
                            : Appearance.colors.colSubtext
                        elide: Text.ElideRight
                    }
                }

                // Percentage pill
                Rectangle {
                    implicitWidth: pctText.implicitWidth + 16
                    implicitHeight: 26
                    radius: height / 2
                    color: PigosUpdates.updateFailed
                        ? Appearance.colors.colErrorContainer
                        : Appearance.colors.colLayer1

                    StyledText {
                        id: pctText
                        anchors.centerIn: parent
                        text: `${PigosUpdates.progress}%`
                        font.pixelSize: Appearance.font.pixelSize.smaller
                        font.weight: Font.Bold
                        color: PigosUpdates.updateFailed
                            ? Appearance.colors.colOnErrorContainer
                            : Appearance.colors.colOnLayer1
                    }
                }

                RippleButton {
                    implicitWidth: 30
                    implicitHeight: 30
                    buttonRadius: Appearance.rounding.full
                    colBackground: "transparent"
                    onClicked: PigosUpdates.closeProgressWindow()

                    contentItem: MaterialSymbol {
                        anchors.centerIn: parent
                        iconSize: 18
                        text: "close"
                        color: Appearance.colors.colOnLayer0
                    }

                    StyledToolTip {
                        text: PigosUpdates.updating
                            ? Translation.tr("Hide window (update continues in background)")
                            : Translation.tr("Close")
                    }
                }
            }

            // Progress bar
            Rectangle {
                Layout.fillWidth: true
                height: 8
                radius: 4
                color: Appearance.colors.colLayer1
                clip: true

                Rectangle {
                    height: parent.height
                    width: Math.max(0, Math.min(1, PigosUpdates.progress / 100)) * parent.width
                    radius: 4
                    color: PigosUpdates.updateFailed
                        ? Appearance.colors.colError
                        : Appearance.m3colors.m3primary

                    Behavior on width {
                        NumberAnimation { duration: 220; easing.type: Easing.OutCubic }
                    }
                }
            }

            // Live log / error output
            Rectangle {
                Layout.fillWidth: true
                Layout.preferredHeight: 210
                radius: Appearance.rounding.normal
                color: Appearance.colors.colLayer1
                border.color: PigosUpdates.updateFailed
                    ? Appearance.colors.colError
                    : Appearance.colors.colOutlineVariant
                border.width: 1
                clip: true

                ListView {
                    id: logList
                    anchors.fill: parent
                    anchors.margins: 10
                    spacing: 3
                    clip: true
                    model: PigosUpdates.logs

                    onCountChanged: {
                        if (count > 0) {
                            Qt.callLater(() => logList.positionViewAtEnd());
                        }
                    }

                    delegate: StyledText {
                        required property var modelData
                        width: logList.width
                        text: modelData.text
                        wrapMode: Text.WrapAnywhere
                        font.family: Appearance.font.family.monospace
                        font.pixelSize: Appearance.font.pixelSize.smallest
                        color: modelData.isError
                            ? Appearance.colors.colError
                            : Appearance.colors.colOnLayer1
                    }

                    StyledText {
                        anchors.centerIn: parent
                        visible: logList.count === 0
                        text: Translation.tr("Waiting for updater output...")
                        font.pixelSize: Appearance.font.pixelSize.smaller
                        color: Appearance.colors.colSubtext
                    }
                }
            }

            // Footer actions
            RowLayout {
                Layout.fillWidth: true
                spacing: 8

                StyledText {
                    Layout.fillWidth: true
                    text: PigosUpdates.updating
                        ? Translation.tr("Hover the sidebar update icon anytime to check progress.")
                        : (PigosUpdates.updateFailed
                            ? Translation.tr("You can roll back to the pre-update snapshot or retry.")
                            : Translation.tr("Desktop shell will reload automatically."))
                    font.pixelSize: Appearance.font.pixelSize.smallest
                    color: Appearance.colors.colSubtext
                    elide: Text.ElideRight
                }

                RippleButton {
                    visible: PigosUpdates.updateFailed && !PigosUpdates.updating
                    implicitWidth: rollbackText.implicitWidth + 20
                    implicitHeight: 32
                    buttonRadius: Appearance.rounding.normal
                    colBackground: Appearance.colors.colErrorContainer
                    onClicked: PigosUpdates.rollback()

                    contentItem: StyledText {
                        id: rollbackText
                        anchors.centerIn: parent
                        text: Translation.tr("Rollback")
                        font.pixelSize: Appearance.font.pixelSize.smaller
                        font.weight: Font.Medium
                        color: Appearance.colors.colOnErrorContainer
                    }
                }

                RippleButton {
                    visible: PigosUpdates.updateFailed && !PigosUpdates.updating
                    implicitWidth: retryText.implicitWidth + 20
                    implicitHeight: 32
                    buttonRadius: Appearance.rounding.normal
                    colBackground: Appearance.m3colors.m3primary
                    onClicked: PigosUpdates.applyUpdate(PigosUpdates.lastFullUpgrade)

                    contentItem: StyledText {
                        id: retryText
                        anchors.centerIn: parent
                        text: Translation.tr("Retry")
                        font.pixelSize: Appearance.font.pixelSize.smaller
                        font.weight: Font.Medium
                        color: Appearance.m3colors.m3onPrimary
                    }
                }

                RippleButton {
                    visible: PigosUpdates.updateSuccess && !PigosUpdates.updating
                    implicitWidth: reloadText.implicitWidth + 20
                    implicitHeight: 32
                    buttonRadius: Appearance.rounding.normal
                    colBackground: Appearance.m3colors.m3primary
                    onClicked: PigosUpdates.reloadNow()

                    contentItem: StyledText {
                        id: reloadText
                        anchors.centerIn: parent
                        text: Translation.tr("Reload Now")
                        font.pixelSize: Appearance.font.pixelSize.smaller
                        font.weight: Font.Medium
                        color: Appearance.m3colors.m3onPrimary
                    }
                }

                RippleButton {
                    implicitWidth: hideText.implicitWidth + 20
                    implicitHeight: 32
                    buttonRadius: Appearance.rounding.normal
                    colBackground: Appearance.colors.colLayer1
                    onClicked: PigosUpdates.closeProgressWindow()

                    contentItem: StyledText {
                        id: hideText
                        anchors.centerIn: parent
                        text: PigosUpdates.updating ? Translation.tr("Hide") : Translation.tr("Close")
                        font.pixelSize: Appearance.font.pixelSize.smaller
                        color: Appearance.colors.colOnLayer1
                    }
                }
            }
        }
    }
}
