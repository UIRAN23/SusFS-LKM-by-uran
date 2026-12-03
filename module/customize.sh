#!/system/bin/sh
# SPDX-License-Identifier: GPL-2.0-only
# Installation only: copy and wire the loader.  The KMI is deliberately not
# inspected or selected here - load.sh owns detection and the override, so an
# install can succeed even when the recovery/installer environment cannot read
# the target kernel's release string.
[ "$KSU" = true ] || [ "$APATCH" = true ] || abort "- KernelSU/APatch-compatible manager required."
[ "$ARCH" = arm64 ] || abort "- arm64 only."
INSTALLED=/data/adb/modules/susfs_guard_lkm
HOOK=/data/adb/post-fs-data.d/00-susfs-guard-lkm.sh
if { [ -e "$HOOK" ] || [ -L "$HOOK" ]; } && ! cmp -s "$HOOK" "$MODPATH/early-dispatch.sh"; then
  [ -f "$INSTALLED/early-dispatch.sh" ] && cmp -s "$HOOK" "$INSTALLED/early-dispatch.sh" || abort "- a different early dispatcher already exists at $HOOK."
fi
if [ -f "$INSTALLED/no_early_load" ]; then
  touch "$MODPATH/no_early_load" || abort "- cannot preserve no_early_load."
else
  touch "$MODPATH/early_load" || abort "- cannot enable early loading."
fi
if [ -s "$INSTALLED/kmi_override" ]; then
  cp -f "$INSTALLED/kmi_override" "$MODPATH/kmi_override" || ui_print "- warning: cannot preserve kmi_override"
fi
set_perm_recursive "$MODPATH" 0 0 0755 0644
set_perm "$MODPATH/bin/susfs_insmod" 0 0 0755
for script in early-dispatch.sh late-load.sh load.sh post-fs-data.sh uninstall.sh; do
  set_perm "$MODPATH/$script" 0 0 0755
done
touch "$MODPATH/skip_mount"
if mkdir -p /data/adb/post-fs-data.d; then
  if cp "$MODPATH/early-dispatch.sh" "$HOOK.tmp" &&
     chmod 0755 "$HOOK.tmp" &&
     mv -f "$HOOK.tmp" "$HOOK"; then
    ui_print "- early dispatcher installed"
  else
    rm -f "$HOOK.tmp"
    ui_print "- warning: early dispatcher unavailable; module post-fs-data still loads"
  fi
else
  ui_print "- warning: common script directory unavailable; module post-fs-data still loads"
fi
ui_print "- SusFS LKM by uran (arm64)"
ui_print "- KMI is selected by the boot loader, not by this installer"
ui_print "- Loader only; no rules are applied"
ui_print "- Reboot to load; will not stack on an already-present susfs"
ui_print "- Early loading enabled by default (disable: create $INSTALLED/no_early_load)."
# Pre-compute the probe map while the manager has a live tracefs: every later
# `-p` load then reuses /data/adb/susfs_probe_map instead of probing again.
# Failure is not fatal - the first `-p` load probes and caches it itself.
if [ -x "$MODPATH/bin/susfs_insmod" ]; then
  if "$MODPATH/bin/susfs_insmod" -P >/dev/null 2>&1; then
    ui_print "- probe map pre-computed ($(uname -r 2>/dev/null))"
  else
    ui_print "- probe map not pre-computed; the first load will do it"
  fi
fi
