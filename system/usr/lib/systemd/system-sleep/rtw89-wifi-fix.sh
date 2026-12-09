#!/bin/sh
# Unload rtw89_8852be before suspend and reload after resume to prevent
# "xtal si not ready" / "timed out to flush pci txch" firmware lockups.
case "$1" in
    pre)
        modprobe -r rtw89_8852be rtw89_pci 2>/dev/null || true
        ;;
    post)
        modprobe rtw89_8852be 2>/dev/null || true
        ;;
esac
