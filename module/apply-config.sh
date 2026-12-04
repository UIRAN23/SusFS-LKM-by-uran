#!/system/bin/sh
# SPDX-License-Identifier: GPL-2.0-only
# Apply persistent user overrides from /data/adb/susfs_lkm/ without touching
# settings the user has left unset (preserving root-manager configuration).

MODDIR=${0%/*}
CFG_DIR="/data/adb/susfs_lkm"
CTL="$MODDIR/bin/susfs_ctl"
MODE="${1:-manual}"

[ -f "$MODDIR/disable" ] && exit 0
[ -f "$MODDIR/remove" ] && exit 0
[ -d "$CFG_DIR" ] || exit 0

HAS_CTL=0
[ -x "$CTL" ] && HAS_CTL=1
HAS_PROC=0
[ -e /proc/susfs_path ] && HAS_PROC=1
PDIR="/sys/module/susfs_guard_lkm/parameters"
HAS_SYS=0
[ -d "$PDIR" ] && HAS_SYS=1

[ "$HAS_CTL" = 1 ] || [ "$HAS_PROC" = 1 ] || [ "$HAS_SYS" = 1 ] || exit 0

mkdir -p "$CFG_DIR" 2>/dev/null
LOG_FILE="$CFG_DIR/apply.log"
if [ -f "$LOG_FILE" ] && [ "$(wc -c < "$LOG_FILE" 2>/dev/null || echo 0)" -gt 65536 ]; then
  : > "$LOG_FILE" 2>/dev/null
fi
exec >>"$LOG_FILE" 2>&1
echo "=== apply-config ($MODE): $(date) ==="

is_runtime_sysfs_param() {
  case "$1" in
    selinux_hide_force|hide_from_apps|no_extra|vfs_inline|prefilter|create_commit|\
    hide_name|min_mnt_id|map_ino|mount_dbg|walk_dbg|su_ctx|avc_su_ctx|\
    avc_priv_app_ctx|or_su_ctx|fail_layer|release|version|uname_spoof_enabled|\
    bootconfig|hide_modules|hide_mounts|hide_list|priority_filter)
      return 0
      ;;
    *)
      return 1
      ;;
  esac
}

proc_write() {
  node="$1"
  msg="$2"
  if [ -e "$node" ]; then
    printf '%s\n' "$msg" > "$node" 2>/dev/null && return 0
  fi
  return 1
}

# 1. Runtime-writable module parameters from params.conf
if [ "$HAS_SYS" = 1 ] && [ -s "$CFG_DIR/params.conf" ]; then
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in
      ""|\#*) continue ;;
      *=*)
        key=${line%%=*}
        val=${line#*=}
        [ -n "$val" ] || continue
        if is_runtime_sysfs_param "$key" && [ -e "$PDIR/$key" ]; then
          printf '%s' "$val" > "$PDIR/$key" 2>/dev/null || \
            echo "warn: failed writing sysfs param $key"
        fi
        ;;
    esac
  done < "$CFG_DIR/params.conf"
fi

# 2. Supercall & proc runtime overrides from runtime.conf (apply ONLY non-empty values)
U_REL=""
U_VER=""
if [ -s "$CFG_DIR/runtime.conf" ]; then
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in
      ""|\#*) continue ;;
      *=*)
        key=${line%%=*}
        val=${line#*=}
        [ -n "$val" ] || continue
        case "$key" in
          hide_sus_mnts)
            if [ "$HAS_CTL" = 1 ]; then
              "$CTL" hide-mounts "$val" || echo "warn: hide-mounts=$val failed"
            fi
            ;;
          avc_spoof)
            if [ "$HAS_CTL" = 1 ]; then
              "$CTL" avc-spoof "$val" || proc_write /proc/susfs_avc_spoof "$val" || true
            else
              proc_write /proc/susfs_avc_spoof "$val" || true
            fi
            ;;
          enable_log)
            if [ "$HAS_CTL" = 1 ]; then
              "$CTL" log "$val" || proc_write /proc/susfs_enable_log "$val" || true
            else
              proc_write /proc/susfs_enable_log "$val" || true
            fi
            ;;
          selinux_hide_force)
            if [ "$HAS_SYS" = 1 ] && [ -e "$PDIR/selinux_hide_force" ]; then
              printf '%s' "$val" > "$PDIR/selinux_hide_force" 2>/dev/null || true
            fi
            ;;
          uname_release)
            U_REL="$val"
            ;;
          uname_version)
            U_VER="$val"
            ;;
          priority_uid_filter)
            if [ "$val" = "__CLEAR__" ]; then
              proc_write /proc/susfs_priority_uid "clear" || true
            elif [ "$HAS_CTL" = 1 ]; then
              "$CTL" priority-uid-filter "$val" || true
            fi
            ;;
          sus_path_uid_filter)
            if [ "$HAS_CTL" = 1 ]; then
              "$CTL" path-uid-filter "$val" || true
            fi
            ;;
        esac
        ;;
    esac
  done < "$CFG_DIR/runtime.conf"
fi

if [ -n "$U_REL" ] || [ -n "$U_VER" ]; then
  [ -n "$U_REL" ] || U_REL="default"
  [ -n "$U_VER" ] || U_VER="default"
  if [ "$HAS_CTL" = 1 ]; then
    "$CTL" uname "$U_REL" "$U_VER" || echo "warn: uname apply failed"
  fi
fi

# 3. Bootconfig / /proc/cmdline spoof (two-way sync with ksud susfs config + bootconfig.txt)
find_ksud_bin() {
  for c in ksud /data/adb/ksu/bin/ksud /data/adb/ksud; do
    if command -v "$c" >/dev/null 2>&1; then
      command -v "$c"
      return 0
    elif [ -x "$c" ]; then
      printf '%s\n' "$c"
      return 0
    fi
  done
  return 1
}

sync_mgr_bootconfig() {
  KSUD_BIN=$(find_ksud_bin || true)
  [ -n "$KSUD_BIN" ] || return 0
  raw_cfg=$("$KSUD_BIN" susfs config cmdline_or_bootconfig list 2>/dev/null) || return 0
  raw_cfg=$(printf '%s' "$raw_cfg" | tr -d '\r\n')
  mgr_path=""
  case "$raw_cfg" in
    \"*\")
      mgr_path=${raw_cfg#\"}
      mgr_path=${mgr_path%\"}
      ;;
  esac

  sync_file="$CFG_DIR/.mgr_bootcfg.path"
  if [ -f "$sync_file" ]; then
    prev_path=$(head -n 1 "$sync_file" 2>/dev/null | tr -d '\r\n' || true)
    if [ "$mgr_path" != "$prev_path" ]; then
      if [ -z "$mgr_path" ]; then
        rm -f "$CFG_DIR/bootconfig.txt"
        : > "$sync_file"
      elif [ "$mgr_path" = "$CFG_DIR/bootconfig.txt" ]; then
        printf '%s\n' "$mgr_path" > "$sync_file"
      elif [ -s "$mgr_path" ]; then
        cp -f "$mgr_path" "$CFG_DIR/bootconfig.txt" 2>/dev/null || true
        printf '%s\n' "$mgr_path" > "$sync_file"
      fi
    elif [ -n "$mgr_path" ] && [ "$mgr_path" != "$CFG_DIR/bootconfig.txt" ] && [ -s "$mgr_path" ]; then
      if ! cmp -s "$mgr_path" "$CFG_DIR/bootconfig.txt" 2>/dev/null; then
        cp -f "$mgr_path" "$CFG_DIR/bootconfig.txt" 2>/dev/null || true
      fi
    elif [ "$mgr_path" = "$CFG_DIR/bootconfig.txt" ] && [ ! -s "$CFG_DIR/bootconfig.txt" ]; then
      "$KSUD_BIN" susfs config cmdline_or_bootconfig remove >/dev/null 2>&1 || true
      : > "$sync_file"
    fi
  else
    if [ -n "$mgr_path" ] && [ "$mgr_path" != "$CFG_DIR/bootconfig.txt" ] && [ ! -s "$CFG_DIR/bootconfig.txt" ] && [ -s "$mgr_path" ]; then
      cp -f "$mgr_path" "$CFG_DIR/bootconfig.txt" 2>/dev/null || true
      printf '%s\n' "$mgr_path" > "$sync_file"
    elif [ -z "$mgr_path" ] && [ -s "$CFG_DIR/bootconfig.txt" ]; then
      if "$KSUD_BIN" susfs config cmdline_or_bootconfig add "$CFG_DIR/bootconfig.txt" >/dev/null 2>&1; then
        printf '%s\n' "$CFG_DIR/bootconfig.txt" > "$sync_file"
      fi
    else
      if [ -n "$mgr_path" ]; then
        printf '%s\n' "$mgr_path" > "$sync_file"
      else
        : > "$sync_file"
      fi
    fi
  fi
}

sync_mgr_bootconfig || true
if [ -s "$CFG_DIR/bootconfig.txt" ] && [ "$HAS_CTL" = 1 ]; then
  "$CTL" bootconfig "@$CFG_DIR/bootconfig.txt" || echo "warn: bootconfig apply failed"
fi

# 4. Persistent path / map / kstat / open_redirect / hide_modules / hide_mounts lists
if [ -s "$CFG_DIR/sus_path.list" ]; then
  while IFS= read -r item || [ -n "$item" ]; do
    case "$item" in ""|\#*) continue ;; esac
    if [ "$HAS_CTL" = 1 ]; then
      "$CTL" add-path "$item" || proc_write /proc/susfs_path "add $item" || true
    else
      proc_write /proc/susfs_path "add $item" || true
    fi
  done < "$CFG_DIR/sus_path.list"
fi

if [ -s "$CFG_DIR/sus_path_loop.list" ] && [ "$HAS_CTL" = 1 ]; then
  while IFS= read -r item || [ -n "$item" ]; do
    case "$item" in ""|\#*) continue ;; esac
    "$CTL" add-path-loop "$item" || true
  done < "$CFG_DIR/sus_path_loop.list"
fi

if [ -s "$CFG_DIR/sus_map.list" ]; then
  while IFS= read -r item || [ -n "$item" ]; do
    case "$item" in ""|\#*) continue ;; esac
    if [ "$HAS_CTL" = 1 ]; then
      "$CTL" add-map "$item" || proc_write /proc/susfs_map "add $item" || true
    else
      proc_write /proc/susfs_map "add $item" || true
    fi
  done < "$CFG_DIR/sus_map.list"
fi

if [ -s "$CFG_DIR/sus_kstat.list" ]; then
  while IFS= read -r item || [ -n "$item" ]; do
    case "$item" in ""|\#*) continue ;; esac
    case "$item" in
      full\|*)
        proc_write /proc/susfs_kstat "update_sus_kstat_full_clone ${item#full|}" || true
        ;;
      update\|*)
        kpath="${item#update|}"
        if [ "$HAS_CTL" = 1 ]; then
          "$CTL" update-kstat "$kpath" || proc_write /proc/susfs_kstat "update_sus_kstat $kpath" || true
        else
          proc_write /proc/susfs_kstat "update_sus_kstat $kpath" || true
        fi
        ;;
      *)
        if [ "$HAS_CTL" = 1 ]; then
          "$CTL" add-kstat "$item" || proc_write /proc/susfs_kstat "add_sus_kstat $item" || true
        else
          proc_write /proc/susfs_kstat "add_sus_kstat $item" || true
        fi
        ;;
    esac
  done < "$CFG_DIR/sus_kstat.list"
fi

if [ -s "$CFG_DIR/open_redirect.list" ]; then
  while IFS= read -r item || [ -n "$item" ]; do
    case "$item" in ""|\#*) continue ;; esac
    case "$item" in
      *\|*)
        IFS='|' read -r r_tgt r_dst r_sch <<EOF
$item
EOF
        ;;
      *)
        read -r r_tgt r_dst r_sch <<EOF
$item
EOF
        ;;
    esac
    [ -n "$r_tgt" ] && [ -n "$r_dst" ] || continue
    [ -n "$r_sch" ] || r_sch=0
    if [ "$HAS_CTL" = 1 ]; then
      "$CTL" open-redirect "$r_tgt" "$r_dst" "$r_sch" || \
        proc_write /proc/susfs_open_redirect "add_open_redirect $r_tgt $r_dst $r_sch" || true
    else
      proc_write /proc/susfs_open_redirect "add_open_redirect $r_tgt $r_dst $r_sch" || true
    fi
  done < "$CFG_DIR/open_redirect.list"
fi

if [ -s "$CFG_DIR/hide_modules.list" ] && [ -e /proc/susfs_hide_modules ]; then
  while IFS= read -r item || [ -n "$item" ]; do
    case "$item" in ""|\#*) continue ;; esac
    proc_write /proc/susfs_hide_modules "add $item" || true
  done < "$CFG_DIR/hide_modules.list"
fi

if [ -s "$CFG_DIR/hide_mounts.list" ] && [ -e /proc/susfs_hide_mounts ]; then
  while IFS= read -r item || [ -n "$item" ]; do
    case "$item" in ""|\#*) continue ;; esac
    proc_write /proc/susfs_hide_mounts "add $item" || true
  done < "$CFG_DIR/hide_mounts.list"
fi

exit 0
