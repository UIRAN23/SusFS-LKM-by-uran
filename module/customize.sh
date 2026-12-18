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
for state_file in early_state load.log; do
  if [ -f "$INSTALLED/$state_file" ]; then
    cp -f "$INSTALLED/$state_file" "$MODPATH/$state_file" 2>/dev/null || true
  fi
done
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

# Refresh module.prop description immediately if SusFS is already active on this boot
REL=$(cat /proc/sys/kernel/osrelease 2>/dev/null) || REL=""
[ -n "$REL" ] || REL="unknown"
BOOT_ID=$(cat /proc/sys/kernel/random/boot_id 2>/dev/null) || BOOT_ID=""
NEW_VER=$(sed -n 's/^version=//p' "$MODPATH/module.prop" 2>/dev/null | head -n 1 | tr -d '\r\n')
DESC=""
if [ -d /sys/module/susfs_guard_lkm ]; then
  KO_VER=$(cat /sys/module/susfs_guard_lkm/version 2>/dev/null | tr -d '\r\n')
  if [ -n "$BOOT_ID" ] && [ -f "$MODPATH/early_state" ] &&
     [ "$(head -n 1 "$MODPATH/early_state" 2>/dev/null)" = "$BOOT_ID" ]; then
    EKMI=$(sed -n '2s/ .*//p' "$MODPATH/early_state" 2>/dev/null)
    if [ -n "$KO_VER" ] && [ -n "$NEW_VER" ] && [ "$KO_VER" != "$NEW_VER" ]; then
      DESC="✅ early loaded (${EKMI:-unknown}, ${KO_VER} -> reboot for ${NEW_VER}) | kernel ${REL}"
    else
      DESC="✅ early loaded (${EKMI:-unknown}) | kernel ${REL}"
    fi
  else
    if [ -n "$KO_VER" ] && [ -n "$NEW_VER" ] && [ "$KO_VER" != "$NEW_VER" ]; then
      DESC="✅ loaded (${KO_VER} -> reboot for ${NEW_VER}) | kernel ${REL}"
    else
      DESC="✅ loaded | kernel ${REL}"
    fi
  fi
elif [ -e /proc/susfs_path ] || { [ -x "$MODPATH/bin/susfs_insmod" ] && "$MODPATH/bin/susfs_insmod" -S >/dev/null 2>&1; }; then
  DESC="✅ present (built-in) | kernel ${REL}"
fi
if [ -n "$DESC" ] && [ -f "$MODPATH/module.prop" ]; then
  DESC=$(printf '%s' "$DESC" | tr -d '#\r\n')
  sed -i "s#^description=.*#description=${DESC}#" "$MODPATH/module.prop" 2>/dev/null || true
fi

ui_print "- SusFS LKM by uran (arm64)"
ui_print "- KMI is selected by the boot loader, not by this installer"
ui_print "- Loader only; no rules are applied"
ui_print "- Will not stack on an already-present susfs"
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

# One-time cleanup of legacy WebUI SusFS overrides (/data/adb/susfs_lkm)
if [ -d /data/adb/susfs_lkm ]; then
  for c in ksud /data/adb/ksu/bin/ksud /data/adb/ksud; do
    if command -v "$c" >/dev/null 2>&1 || [ -x "$c" ]; then
      KSUD_BIN=$(command -v "$c" 2>/dev/null || printf '%s' "$c")
      raw_bc=$("$KSUD_BIN" susfs config cmdline_or_bootconfig list 2>/dev/null | tr -d '\r\n' || true)
      if [ "$raw_bc" = '"/data/adb/susfs_lkm/bootconfig.txt"' ]; then
        "$KSUD_BIN" susfs config cmdline_or_bootconfig remove >/dev/null 2>&1 || true
      fi
      break
    fi
  done
  rm -rf /data/adb/susfs_lkm 2>/dev/null || true
  ui_print "- cleared legacy /data/adb/susfs_lkm rules"
fi
rm -f "$INSTALLED/apply-config.sh" "$INSTALLED/service.sh" "$INSTALLED/bin/susfs_ctl" 2>/dev/null || true

# Hot-apply WebUI & metadata without reboot (never touch/unload the live .ko;
# SukiSU-Nova/FinaSU/BakaSU use native MODULE_HOT_INSTALL_REQUEST; older managers/APatch sync webroot).
if [ "$KSU_HAS_HOT_INSTALL" = "true" ]; then
  MODULE_HOT_INSTALL_REQUEST=true
  ui_print "- hot install requested (WebUI active immediately; reboot to load updated .ko)"
elif [ -d "$MODPATH/webroot" ]; then
  if mkdir -p "$INSTALLED" &&
     rm -rf "$INSTALLED/webroot.tmp" "$INSTALLED/webroot.old" &&
     cp -r "$MODPATH/webroot" "$INSTALLED/webroot.tmp" &&
     set_perm_recursive "$INSTALLED/webroot.tmp" 0 0 0755 0644; then
    [ ! -d "$INSTALLED/webroot" ] || mv -f "$INSTALLED/webroot" "$INSTALLED/webroot.old"
    if mv -f "$INSTALLED/webroot.tmp" "$INSTALLED/webroot"; then
      rm -rf "$INSTALLED/webroot.old"
      [ -s "$INSTALLED/kmis" ] || cp -f "$MODPATH/kmis" "$INSTALLED/kmis" 2>/dev/null || true
      ui_print "- WebUI hot-applied (no reboot required)"
    else
      [ ! -d "$INSTALLED/webroot.old" ] || mv -f "$INSTALLED/webroot.old" "$INSTALLED/webroot"
      rm -rf "$INSTALLED/webroot.tmp"
      ui_print "- warning: WebUI hot-apply failed; will apply on reboot"
    fi
  else
    rm -rf "$INSTALLED/webroot.tmp"
    ui_print "- warning: WebUI hot-apply failed; will apply on reboot"
  fi
fi
