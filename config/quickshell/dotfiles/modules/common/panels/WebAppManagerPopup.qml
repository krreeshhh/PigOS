import qs.modules.common
import qs.modules.common.widgets
import QtQuick
import QtQuick.Layouts
import QtQuick.Controls
import QtQuick.Controls.Material
import Quickshell
import Quickshell.Wayland
import Quickshell.Io

PanelWindow {
    id: root
    visible: false

    anchors {
        top: true
        bottom: true
        left: true
        right: true
    }
    color: "transparent"

    WlrLayershell.layer: WlrLayer.Overlay
    WlrLayershell.keyboardFocus: root.shown ? WlrKeyboardFocus.Exclusive : WlrKeyboardFocus.None
    WlrLayershell.namespace: "quickshell"

    property bool shown: false
    property bool busy: false
    property string statusMessage: ""
    property bool statusError: false

    ListModel {
        id: webappsModel
    }

    function open(): void {
        closeTimer.stop();
        statusMessage = "";
        statusError = false;
        nameField.text = "";
        urlField.text = "https://";
        root.visible = true;
        root.shown = true;
        refreshList();
        nameField.forceActiveFocus();
    }

    function close(): void {
        if (!root.shown) return;
        root.shown = false;
        closeTimer.restart();
    }

    function toggle(): void {
        if (root.shown && root.visible) {
            close();
        } else {
            open();
        }
    }

    function refreshList(): void {
        listProc.running = false;
        listProc.running = true;
    }

    function createWebApp(): void {
        const name = nameField.text.trim();
        const url = urlField.text.trim();
        if (!name) {
            statusError = true;
            statusMessage = "Please enter an app name.";
            nameField.forceActiveFocus();
            return;
        }
        if (!url || url === "http://" || url === "https://") {
            statusError = true;
            statusMessage = "Please enter a valid website URL.";
            urlField.forceActiveFocus();
            return;
        }
        busy = true;
        statusError = false;
        statusMessage = "Fetching icon and creating web app…";
        const scriptPath = Quickshell.env("HOME") + "/.config/DotFiles/launcher/webapp_manager.py";
        createProc.command = ["python3", scriptPath, "add", name, url, "auto"];
        createProc.running = true;
    }

    function removeWebApp(name: string): void {
        if (busy) return;
        const scriptPath = Quickshell.env("HOME") + "/.config/DotFiles/launcher/webapp_manager.py";
        removeProc.command = ["python3", scriptPath, "remove", name];
        removeProc.running = true;
    }

    Timer {
        id: closeTimer
        interval: 180
        repeat: false
        onTriggered: {
            if (!root.shown) root.visible = false;
        }
    }

    Process {
        id: listProc
        command: [
            "python3", "-c",
            "import sys, json, os; sys.path.insert(0, os.path.expanduser('~/.config/DotFiles/launcher')); import webapp_manager; print(json.dumps(webapp_manager.list_webapps()))"
        ]
        stdout: StdioCollector {
            onStreamFinished: {
                webappsModel.clear();
                try {
                    const items = JSON.parse(text.trim() || "[]");
                    for (const item of items) {
                        webappsModel.append({
                            name: item.name || "",
                            url: item.url || "",
                            category: item.category || "Browser",
                            icon: item.icon || ""
                        });
                    }
                } catch (e) {}
            }
        }
    }

    Process {
        id: createProc
        onExited: (exitCode, exitStatus) => {
            root.busy = false;
            if (exitCode === 0) {
                root.statusError = false;
                root.statusMessage = `Created "${nameField.text.trim()}"`;
                nameField.text = "";
                urlField.text = "https://";
                root.refreshList();
            } else {
                root.statusError = true;
                root.statusMessage = "Failed to create web app.";
            }
        }
    }

    Process {
        id: removeProc
        onExited: (exitCode, exitStatus) => {
            root.refreshList();
        }
    }

    IpcHandler {
        target: "webappManager"
        function open(): void { root.open(); }
        function close(): void { root.close(); }
        function toggle(): void { root.toggle(); }
    }

    // Backdrop overlay (matches AuthDialog)
    Rectangle {
        anchors.fill: parent
        color: Qt.rgba(0, 0, 0, 0.48)
        opacity: root.shown ? 1.0 : 0.0

        Behavior on opacity {
            NumberAnimation { duration: 180; easing.type: Easing.OutCubic }
        }

        MouseArea {
            anchors.fill: parent
            onClicked: root.close()
        }
    }

    // Central Dialog Card
    Rectangle {
        id: dialogCard
        anchors.centerIn: parent
        width: 560
        height: Math.min(680, mainLayout.implicitHeight + 40)
        radius: Appearance.rounding.large
        color: Appearance.colors.colLayer0
        border.color: Appearance.colors.colOutlineVariant
        border.width: 1
        clip: true

        opacity: root.shown ? 1.0 : 0.0
        scale: root.shown ? 1.0 : 0.92

        Behavior on opacity {
            NumberAnimation { duration: 200; easing.type: Easing.OutCubic }
        }
        Behavior on scale {
            NumberAnimation { duration: 200; easing.type: Easing.OutBack }
        }

        Keys.onEscapePressed: root.close()

        MouseArea {
            anchors.fill: parent
            onClicked: {}
        }

        ColumnLayout {
            id: mainLayout
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.top: parent.top
            anchors.margins: 20
            spacing: 14

            // Header
            RowLayout {
                Layout.fillWidth: true
                spacing: 12

                Rectangle {
                    width: 40
                    height: 40
                    radius: 20
                    color: Appearance.colors.colPrimaryContainer

                    MaterialSymbol {
                        anchors.centerIn: parent
                        text: "language"
                        iconSize: 22
                        color: Appearance.colors.colOnPrimaryContainer
                    }
                }

                ColumnLayout {
                    Layout.fillWidth: true
                    spacing: 2

                    StyledText {
                        text: "Web App Manager"
                        font.pixelSize: Appearance.font.pixelSize.title
                        font.weight: Font.DemiBold
                        color: Appearance.colors.colOnLayer0
                    }
                    StyledText {
                        text: "Create standalone web apps (PWAs) for your launcher"
                        font.pixelSize: Appearance.font.pixelSize.small
                        color: Appearance.colors.colSubtext
                    }
                }

                RippleButton {
                    implicitWidth: 34
                    implicitHeight: 34
                    buttonRadius: 17
                    colBackground: Appearance.colors.colLayer1
                    onClicked: root.close()

                    contentItem: MaterialSymbol {
                        anchors.centerIn: parent
                        text: "close"
                        iconSize: 18
                        color: Appearance.colors.colOnLayer1
                    }
                }
            }

            // Inputs
            ColumnLayout {
                Layout.fillWidth: true
                spacing: 10

                MaterialTextField {
                    id: nameField
                    Layout.fillWidth: true
                    Material.background: Appearance.colors.colLayer0
                    placeholderText: "App Name (e.g. Notion, ChatGPT)"
                    onAccepted: urlField.forceActiveFocus()
                }

                MaterialTextField {
                    id: urlField
                    Layout.fillWidth: true
                    Material.background: Appearance.colors.colLayer0
                    placeholderText: "Website URL"
                    text: "https://"
                    onAccepted: root.createWebApp()
                }
            }

            // Status + Create Button
            RowLayout {
                Layout.fillWidth: true
                spacing: 10

                StyledText {
                    Layout.fillWidth: true
                    text: root.statusMessage
                    elide: Text.ElideRight
                    font.pixelSize: Appearance.font.pixelSize.small
                    color: root.statusError ? Appearance.colors.colError : Appearance.colors.colPrimary
                }

                DialogButton {
                    buttonText: "Cancel"
                    onClicked: root.close()
                }

                DialogButton {
                    enabled: !root.busy
                    buttonText: root.busy ? "Creating…" : "Create Web App"
                    colBackground: Appearance.colors.colPrimary
                    colBackgroundHover: Appearance.colors.colPrimaryHover
                    colRipple: Appearance.colors.colPrimaryActive
                    colText: Appearance.colors.colOnPrimary
                    onClicked: root.createWebApp()
                }
            }

            Rectangle {
                Layout.fillWidth: true
                height: 1
                color: Appearance.colors.colOutlineVariant
            }

            StyledText {
                text: `Installed Web Apps (${webappsModel.count})`
                font.pixelSize: Appearance.font.pixelSize.small
                font.weight: Font.Medium
                color: Appearance.colors.colSubtext
            }

            // Installed Web Apps List
            ListView {
                id: appsList
                Layout.fillWidth: true
                Layout.preferredHeight: Math.min(230, Math.max(54, webappsModel.count * 52))
                clip: true
                spacing: 6
                model: webappsModel

                delegate: Rectangle {
                    width: appsList.width
                    height: 46
                    radius: Appearance.rounding.normal
                    color: Appearance.colors.colLayer1

                    RowLayout {
                        anchors.fill: parent
                        anchors.leftMargin: 12
                        anchors.rightMargin: 8
                        spacing: 10

                        MaterialSymbol {
                            text: "public"
                            iconSize: 18
                            color: Appearance.colors.colPrimary
                        }

                        ColumnLayout {
                            Layout.fillWidth: true
                            spacing: 0

                            StyledText {
                                Layout.fillWidth: true
                                text: model.name
                                elide: Text.ElideRight
                                font.pixelSize: Appearance.font.pixelSize.normal
                                color: Appearance.colors.colOnLayer1
                            }
                            StyledText {
                                Layout.fillWidth: true
                                text: `${model.url} • ${model.category}`
                                elide: Text.ElideRight
                                font.pixelSize: Appearance.font.pixelSize.smaller
                                color: Appearance.colors.colSubtext
                            }
                        }

                        RippleButton {
                            implicitWidth: 30
                            implicitHeight: 30
                            buttonRadius: 15
                            colBackground: "transparent"
                            onClicked: root.removeWebApp(model.name)

                            contentItem: MaterialSymbol {
                                anchors.centerIn: parent
                                text: "delete"
                                iconSize: 18
                                color: Appearance.colors.colError
                            }
                        }
                    }
                }
            }
        }
    }
}
