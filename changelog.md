# Changelog

## v2.4.0-r20

**Full Changelog**: https://github.com/UIRAN23/SusFS-LKM-by-uran/compare/v2.4.0-r19...v2.4.0-r20

## v2.4.0-r19

**Full Changelog**: https://github.com/UIRAN23/SusFS-LKM-by-uran/compare/v2.4.0-r18...v2.4.0-r19

## v2.4.0-r18

**Full Changelog**: https://github.com/UIRAN23/SusFS-LKM-by-uran/compare/v2.4.0-r17...v2.4.0-r18

## v2.4.0-r17

**Full Changelog**: https://github.com/UIRAN23/SusFS-LKM-by-uran/compare/v2.4.0-r16...v2.4.0-r17

## v2.4.0-r16

**Full Changelog**: https://github.com/UIRAN23/SusFS-LKM-by-uran/compare/v2.4.0-r15...v2.4.0-r16

## v2.4.0-r15

**Full Changelog**: https://github.com/UIRAN23/SusFS-LKM-by-uran/compare/v2.4.0-r14...v2.4.0-r15

## v2.4.0-r14

**Full Changelog**: https://github.com/UIRAN23/SusFS-LKM-by-uran/compare/v2.4.0-r13...v2.4.0-r14

## v2.4.0-r13

**Full Changelog**: https://github.com/UIRAN23/SusFS-LKM-by-uran/compare/v2.4.0-r12...v2.4.0-r13

## v2.4.0-r12

**Full Changelog**: https://github.com/UIRAN23/SusFS-LKM-by-uran/compare/v2.4.0-r11...v2.4.0-r12

## v2.4.0-r11

**Full Changelog**: https://github.com/UIRAN23/SusFS-LKM-by-uran/compare/v2.4.0-r10...v2.4.0-r11

## v2.4.0-r10

**Full Changelog**: https://github.com/UIRAN23/SusFS-LKM-by-uran/compare/v2.4.0-r9...v2.4.0-r10

## v2.4.0-r9

**Full Changelog**: https://github.com/UIRAN23/SusFS-LKM-by-uran/compare/v2.4.0-r8...v2.4.0-r9

## v2.4.0-r8

**Full Changelog**: https://github.com/UIRAN23/SusFS-LKM-by-uran/compare/v2.4.0-r7...v2.4.0-r8

## v2.4.0-r7

**Full Changelog**: https://github.com/UIRAN23/SusFS-LKM-by-uran/compare/v2.4.0-r6...v2.4.0-r7

## v2.4.0-r6

- Replaced unsafe `filename_parentat` / `mnt_want_write` path in `create_gate` with exported `user_path_at_empty` / `user_path_at` + lookup bypass, fixing spontaneous `ProcessStablePh` kernel panics.
- Set `selinux_hide` LKM takeover to opt-in (`selinux_hide_force=0`) so native manager `selinux_hide` works on BakaSU, SukiSU-Nova, FinaSU, and KernelSU even with `early_load`.
- Fixed `__ro_after_init` writes in `spoof_cmdline_phys.c` via `ksu_patch_text()`.
- Added full ARM64 BTI/PAC landing-pad support (`susfs_bti.h`), fixed AArch32 `compat` `unshare` syscall number (`97` -> `337`), skipped redundant `mount_mnt` FP hooks when inline lookup 3/3 is armed, and hardened `packages.list` observer + APatch installer support.

## v2.4.0-r5

- Defaulted `early_load` during module install/upgrade.
- Synced `hide_modules` / `init_uts_ns` / `0x55554` allowlist / `/data` bind-mount `mnt_root` hiding improvements.
