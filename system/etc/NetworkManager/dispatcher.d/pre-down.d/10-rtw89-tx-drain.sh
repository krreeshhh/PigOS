#!/usr/bin/env bash
# Allow rtw89_8852be PCIe TX descriptors (txwd) to drain cleanly before
# NetworkManager tears down a wireless interface for re-activation.
IFACE="${1:-}"
ACTION="${2:-}"

if [ "$ACTION" = "pre-down" ] && [[ "$IFACE" == wlan* || "$IFACE" == wlp* ]]; then
    sleep 0.5
fi
