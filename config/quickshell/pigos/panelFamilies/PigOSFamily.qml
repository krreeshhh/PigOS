import QtQuick
import Quickshell

import qs.modules.common
import qs.modules.pigos.background
import qs.modules.pigos.bar
import qs.modules.pigos.dock
import qs.modules.pigos.lock
import qs.modules.pigos.mediaControls
import qs.modules.pigos.notificationPopup
import qs.modules.pigos.onScreenDisplay
import qs.modules.pigos.onScreenKeyboard
import qs.modules.pigos.regionSelector
import qs.modules.pigos.screenCorners
import qs.modules.pigos.screenTranslator
import qs.modules.pigos.sessionScreen
import qs.modules.pigos.sidebarRight
import qs.modules.pigos.overlay
import qs.modules.pigos.verticalBar

Scope {
    PanelLoader { extraCondition: !Config.options.bar.vertical; component: Bar {} }
    PanelLoader { component: Background {} }
    PanelLoader { extraCondition: Config.options.dock.enable; component: Dock {} }
    PanelLoader { component: Lock {} }
    PanelLoader { component: MediaControls {} }
    PanelLoader { component: NotificationPopup {} }
    PanelLoader { component: OnScreenDisplay {} }
    PanelLoader { component: OnScreenKeyboard {} }
    PanelLoader { component: Overlay {} }
    PanelLoader { component: RegionSelector {} }
    PanelLoader { component: ScreenCorners {} }
    PanelLoader { component: ScreenTranslator {} }
    PanelLoader { component: SessionScreen {} }
    PanelLoader { component: SidebarRight {} }
    PanelLoader { extraCondition: Config.options.bar.vertical; component: VerticalBar {} }
}
