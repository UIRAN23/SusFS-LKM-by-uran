#!/system/bin/sh
# SPDX-License-Identifier: GPL-2.0-only
MODDIR=${0%/*}
if [ -e /proc/susfs_path ] || [ -d /sys/module/susfs_guard_lkm ] || { [ -x "$MODDIR/bin/susfs_insmod" ] && "$MODDIR/bin/susfs_insmod" -S >/dev/null 2>&1; }; then
  exit 0
fi
exec /system/bin/sh "$MODDIR/load.sh"
