# Changelog

## v2.4.0-r20

### English

- Upgraded WebUI and GitHub Pages site to Material 3 Expressive with live WebUI showcase and direct ZIP/.ko downloads.
- Simplified user descriptions and added multilingual release notes support.

### Русский

- Переведён WebUI и сайт проекта на Material 3 Expressive с живым макетом экрана WebUI и прямым скачиванием ZIP и .ko.
- Упрощены описания и добавлена поддержка двуязычного ченджлога.

## v2.4.0-r19

### English

- Synced upstream kernel stealth hooks and refactored loader-only WebUI controls.

### Русский

- Синхронизированы апстрим-хуки ядра и упрощён одноэкранный интерфейс загрузчика в WebUI.

## v2.4.0-r6

### English

- Replaced unsafe `filename_parentat` / `mnt_want_write` path in `create_gate` with exported `user_path_at_empty` / `user_path_at` + lookup bypass, fixing spontaneous kernel panics.
- Set `selinux_hide` LKM takeover to opt-in (`selinux_hide_force=0`) so native manager `selinux_hide` works with `early_load`.
- Fixed `__ro_after_init` writes in `spoof_cmdline_phys.c` via `ksu_patch_text()`.
- Added full ARM64 BTI/PAC landing-pad support (`susfs_bti.h`), fixed AArch32 `compat` `unshare` syscall number (`97` -> `337`), and hardened APatch installer support.

### Русский

- Заменён небезопасный путь в `create_gate` на `user_path_at_empty` / `user_path_at`, что устранило спонтанные паники ядра.
- Перехват `selinux_hide` в LKM сделан опциональным для совместимости с менеджерами BakaSU, SukiSU-Nova, FinaSU и KernelSU.
- Исправлена запись в `__ro_after_init` через `ksu_patch_text()`.
- Добавлена полная поддержка ARM64 BTI/PAC и улучшена установка в APatch.

## v2.4.0-r5

### English

- Enabled `early_load` by default during module install/upgrade.
- Synced `hide_modules`, `init_uts_ns`, `0x55554` allowlist, and `/data` bind-mount hiding improvements.

### Русский

- По умолчанию включена ранняя загрузка `early_load` при установке и обновлении модуля.
- Обновлены механизмы скрытия модулей ядра, `init_uts_ns`, исключений `0x55554` и bind-маунтов `/data`.
