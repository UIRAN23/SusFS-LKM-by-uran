**English** · [Русский](README.ru.md)

# SusFS LKM by uran

Loadable kernel module (`susfs_guard_lkm`) implementing **SUSFS v2.4.0** for `arm64` Android GKI kernels (`android12-5.10` – `android17-6.18`), synced with [`inforcqb/susfs4ksu-lkm`](https://github.com/inforcqb/susfs4ksu-lkm) (`feat/2.4.0` @ `a1c23f8`, PRs `#259`/`#260`/`#261`) and feature-aligned with upstream [`simonpunk/susfs4ksu`](https://gitlab.com/simonpunk/susfs4ksu) (including `96e50cb` symbol hiding updates).

- **Loader-only module architecture:** loads the `.ko` early, exposes standard SUSFS `reboot(2)` supercall ABIs (`0x55550`–`0x60030`) and `/proc/susfs_*` nodes, and leaves rule configuration to your root manager / `ksu_susfs`.
- **Single-screen MD3 WebUI:** status hero card, driver/kernel/stealth telemetry, Early Load switch, KMI Override, `susfs_insmod -P`, diagnostics export, `load.log` viewer, and Settings dialog via top-right gear button (Language, Theme, Material You / Custom Color, legacy rule cleanup).
- **Pages / Docs:** enable GitHub Pages on [docs/](docs/) for the EN/RU landing page.

---

## Supported KMI Targets

| Android | Kernel | Target Artifact |
| :--- | :--- | :--- |
| Android 12 | 5.10 | `android12-5.10` |
| Android 13 | 5.10 / 5.15 | `android13-5.10`, `android13-5.15` |
| Android 14 | 5.15 / 6.1 | `android14-5.15`, `android14-6.1` |
| Android 15 | 6.6 | `android15-6.6` |
| Android 16 | 6.12 | `android16-6.12` |
| Android 17 | 6.18 | `android17-6.18` |

---

## SUSFS Features & Upstream Parity

| Feature (`CONFIG_KSU_SUSFS_*`) | Supercall / Interface | LKM Coverage |
| :--- | :--- | :--- |
| `SUS_PATH` (+ `_LOOP`, `_UID_FILTER`) | `0x55550`, `0x55553`, `0x55554`, `/proc/susfs_path` | Lockless RCU dual-hash (`ptr` + `ino`), dirent prefilter, `create_gate`, `O_PATH` post-check |
| `SUS_MOUNT` | `0x55561`, `/proc/susfs_hide_mounts` | Bind-mount source + `mountinfo`/`mounts`/`mountstats`/`statx`/`fdinfo` hiding & `generic_shutdown_super` cleanup |
| `SUS_KSTAT` (+ `UPDATE`, `STATICALLY`) | `0x55570`, `0x55571`, `0x55572`, `/proc/susfs_kstat` | `stat`/`fstat`/`statx`/`compat`, `show_map_vma`, `vfs_statfs` (`f_frsize`/`f_flags`), `/proc/<pid>/fdinfo` & `inotify` fdinfo |
| `SUS_MAP` | `0x60020`, `/proc/susfs_map` | `/proc/*/maps`, `smaps`, `map_files`, `fd`, page-walk / GUP filtering |
| `OPEN_REDIRECT` | `0x555c0`, `/proc/susfs_open_redirect` | 5 `UID_SCHEME`s, `d_path`, `vfs_statfs`, `maps`, `fdinfo` disguise |
| `SPOOF_UNAME` | `0x55590` | `init_uts_ns` (`uts_sem`) + `newuname` syscall hooks |
| `SPOOF_CMDLINE_OR_BOOTCONFIG` | `0x555b0` | RO pointer fixmap publishing for `/proc/cmdline` and `/proc/bootconfig` |
| `HIDE_KSU_SUSFS_SYMBOLS` | Auto-armed (`CMD_SUSFS_SHOW_ENABLED_FEATURES`) | `/proc/modules` + `/sys/module/*` + `/proc/kallsyms` (prefixes, substrings, and exact KernelSU/SUSFS symbols) |
| `ENABLE_LOG` + `AVC_LOG_SPOOFING` | `0x555a0`, `0x60010`, `/proc/susfs_avc_spoof` | PAC-safe `slow_avc_audit` entry stub + kprobe conflict fallback |
| `PRIORITY_UID_FILTER` | `0x60030`, `/proc/susfs_priority_uid` | `getpriority`/`setpriority`/`ioprio_get`/`ioprio_set` + KernelSU package observer auto-refresh (`O_NOATIME`) |

### LKM Engineering Highlights

- **Runtime BTF & no-BTF `lsm_hook`:** derives `lsm_static_call` / `security_hook_list` offsets from device BTF instead of compile-time `MAX_LSM_COUNT` assumptions, with head scanning fallback on no-BTF `5.10` kernels.
- **PAC-safe hooks & pre-load probe map:** assembly entry stubs for `slow_avc_audit`, `inode_permission`, and `generic_shutdown_super`; `susfs_insmod -P`/`-p` caches inline capabilities into `/data/adb/susfs_probe_map` via a private tracefs instance.
- **SELinux write hooks (PR `#260`):** legacy LKM `selinux_hide` write overrides are retired; KernelSU/manager native `selinux_hide` is preserved untouched while kernel `avc_spoof` remains active.
- **KallRecon hardening (PR `#259`, PR `#261`):** 2MB tail-trim fix and bounds checks on compressed token tables.

---

## Installation

### 1. KernelSU / APatch ZIP (Recommended)

1. Download `SusFS-LKM-by-uran-<version>.zip` from [Releases](https://github.com/UIRAN23/SusFS-LKM-by-uran/releases).
2. Flash in **KernelSU / BakaSU / FinaSU (FolkSU) / SukiSU-Nova / APatch** and reboot.
   - **Hot install:** BakaSU, FinaSU, and SukiSU-Nova support native `MODULE_HOT_INSTALL_REQUEST` (WebUI updates immediately; reboot still loads the updated `.ko`). APatch / older managers sync `webroot/` directly.
   - **Manager compatibility:** all listed managers drive SUSFS v2.4.0 via `0x55550`–`0x60030` (`expose_proc=1`); BakaSU and SukiSU-Nova also support `0x55554` (`sus_path_uid_filter`). On FinaSU `android17-6.18-kg5`/`-kg6` kernels, `kmi.sh` maps `ksud` output to packaged `android17-6.18`.
3. Manage loader options in WebUI:
   - **Early Load** (`early_load`, enabled by default): loads before Zygote via `/data/adb/post-fs-data.d/00-susfs-guard-lkm.sh`. Disable via WebUI or by creating `/data/adb/modules/susfs_guard_lkm/no_early_load`.
   - **KMI Override:** keep `Auto` unless a custom kernel requires an explicit KMI (`kmi_override`).
   - Built-in SUSFS kernels (`/proc/susfs_path` or `susfs_insmod -S` `SYS_reboot` probe) are automatically skipped without stacking.

### 2. Manual / Standalone `.ko` Load

- **Standalone `.ko`:** download `SusFS-LKM-by-uran-<version>-<kmi>.ko` matching your kernel for custom `.ko` loaders or CLI loading. (Note: managers such as FinaSU configure SUSFS over the supercall ABI/module system and do not auto-load third-party SUSFS `.ko` files without flashing the ZIP module.)
- **CLI:** load via `ksud insmod <file>.ko` or `bin/susfs_insmod -p <file>.ko expose_proc=1` from the ZIP; unload via `rmmod susfs_guard_lkm`.

---

## Module Parameters

| Parameter | Default / Purpose |
| :--- | :--- |
| `expose_proc` | Create `/proc/susfs_*` root control nodes (`bool`, default enabled) |
| `hide_modules` | Comma/space list or `set`/`add`/`del`/`clear` commands for extra `.ko` names hidden alongside `susfs_guard_lkm` |
| `su_ctx` / `avc_su_ctx` | SELinux domain contexts checked by access/AVC spoofing gates |
| `hide_from_apps` | Gate `sus_path` hiding to umounted app UIDs (`1`) or apply globally (`0`) |
| `priority_filter` | Comma-separated package list for `priority_uid_filter` |
| `uname_spoof_enabled` | Enable/disable `uname` spoofing |
| `enable_log` | Runtime SUSFS kernel log verbosity (`0`/`1`, read-only param; toggle live via `0x555a0` or `/proc/susfs_enable_log`) |

---

## Building via GitHub Actions

Run **Build SusFS LKM by uran** workflow:

- **`kernel`**: `universal` (builds all 8 `.ko` targets + ZIP) or a single KMI.
- **`publish_release`**: creates a GitHub Release (`v2.4.0-rN`) and updates `update.json` / `changelog.md`.
- **`release_tag`**: optional custom tag (`v2.4.0-rN` or `rN`; auto-increments if empty).

Changes under `docs/` and `*.md` files do not trigger CI builds.

---

## Upstream & Credits

- Based on [`inforcqb/susfs4ksu-lkm`](https://github.com/inforcqb/susfs4ksu-lkm) ([/proc interfaces docs](https://github.com/inforcqb/susfs4ksu-lkm/blob/main/PROC_INTERFACES.en.md))
- Upstream SUSFS: [`simonpunk/susfs4ksu`](https://gitlab.com/simonpunk/susfs4ksu)
- Dependencies & inspiration: [SukiSU-Ultra](https://github.com/SukiSU-Ultra/SukiSU-Ultra), [KallRecon](https://github.com/Dere3046/KallRecon), [HooKern](https://github.com/Dere3046/HooKern)

## License

GPL-2.0 — see [LICENSE](LICENSE). Provided for research and educational use at your own risk.
