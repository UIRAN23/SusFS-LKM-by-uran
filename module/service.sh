#!/system/bin/sh
# SPDX-License-Identifier: GPL-2.0-only
# Late-start hook: re-apply user SusFS overrides once data & manager setup finish.

MODDIR=${0%/*}
[ -f "$MODDIR/disable" ] && exit 0
[ -f "$MODDIR/remove" ] && exit 0
[ "$(getprop persist.sys.safemode)" != 1 ] || exit 0
[ "$(getprop ro.sys.safemode)" != 1 ] || exit 0

i=0
while [ "$i" -lt 10 ]; do
  if [ -d /sys/module/susfs_guard_lkm ] || [ -e /proc/susfs_path ]; then
    break
  fi
  sleep 1
  i=$((i + 1))
done

if [ -f "$MODDIR/apply-config.sh" ]; then
  sh "$MODDIR/apply-config.sh" late >/dev/null 2>&1 || true
fi

exit 0
