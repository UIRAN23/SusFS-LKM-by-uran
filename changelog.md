# Changelog

## v2.4.0-r25

### English

- Fixed KallRecon 2MB-aligned _end symbol truncation (#294)
- Skipped pre-syscall create_gate lookups when only self-protect /proc nodes exist and fixed linkat cross-FS error translation
- Matched hidden-path O_CREAT and lookup-family -ENOTDIR errors to -ENOENT across 13 syscalls (with 6.12+ PACIASP landing pads)
- Validated mount_mnt syscall arguments before pathname reads, improved root-allowed app fallback gating, and updated KernelSU selinux_hide symbol list

### Русский

- Исправлено обрезание 2MB-выровненного символа _end в KallRecon (#294)
- Ускорен create_gate (пропуск предварительного резолва путей при отсутствии пользовательских правил) и исправлен код возврата linkat
- Приведены к -ENOENT ошибки O_CREAT и -ENOTDIR для скрытых путей в 13 системных вызовах (с сохранением PACIASP на 6.12+)
- Добавлена проверка аргументов mount_mnt до чтения путей, улучшен фолбэк видимости для root-приложений и обновлён список symbol_hide

## v2.4.0-r24

### English

- Resolved saved_boot_config at runtime via boot_config_proc_show code scan and mnt_id_xa via kallsyms to fix 6.18.65 load failures
- Answered hidden procfs create probes with ENOENT and skipped create_gate path lookups for system UIDs (<10000) during boot
- Made no_extra a bool parameter suppressing all /proc control nodes while keeping LSM/dirent hiding active
- Hardened hook teardown and failed-init rollback across HooKern, kprobe, syscall table (FP), and LSM hooks, and added FinaSU/FolkSU v2.2.0 symbol_hide entries

### Русский

- Динамический поиск saved_boot_config по коду boot_config_proc_show и mnt_id_xa через kallsyms (исправляет ошибку загрузки на 6.18.65)
- Ответ ENOENT при попытке создания скрытых узлов procfs и быстрый пропуск системных UID (<10000) в create_gate при загрузке
- Параметр no_extra переведён в bool и отключает создание всех /proc-узлов модуля с сохранением LSM/dirent скрытия
- Усилена безопасность снятия хуков и отката при ошибках инициализации и выгрузки (HooKern, kprobe, FP, LSM), добавлены символы FinaSU/FolkSU v2.2.0 в symbol_hide

## v2.4.0-r23

### English

- Fixed BTI faults with RET X17 inline trampolines and PSTATE.BTYPE clear on kprobe skips
- Added /proc/<pid>/fd hiding (PROC_FD_LINK) and probe cache v2 invalidation
- Fixed ksu_lsm_layout_verify stack buffer size, hook unregister reset, app_zygote isolated UIDs (90000+), secondary sus_path LSM hooks, OOM supercall safety, and spoof_cmdline rollback
- Ported ENOTDIR/EISDIR/EROFS error-oracle fixes, safe symbol_hide additions, and android17-6.18-kgN KMI mapping in kmi.sh

### Русский

- Исправлены сбои BTI: переход на RET X17 в inline-трамплинах и сброс PSTATE.BTYPE при пропуске kprobe
- Добавлено скрытие /proc/<pid>/fd (PROC_FD_LINK) и обновление кеша пробирования до v2
- Исправлены буфер ksu_lsm_layout_verify, сброс при unregister, изолированные UID app_zygote (90000+), вторичные LSM-хуки sus_path, OOM-ответ supercall и откат spoof_cmdline
- Портированы фиксы ENOTDIR/EISDIR/EROFS, безопасные символы symbol_hide и поддержка android17-6.18-kgN в kmi.sh

## v2.4.0-r22

### English

- Fixed 6.12+ mount_ns lock ordering, statx 64-bit timestamps, kstat update kstatfs preservation, hide_modules sysfs locking, and mount_mnt unload drain
- Optimized getdents64 prefilter gating, open_redirect UID scheme bitmask, AT_EMPTY_PATH fast skip, and O(log N) sus_map VMA lookup
- Fixed O_PATH ancestor hiding via sus_path_path_hidden
- Added built-in SUSFS SYS_reboot probe (susfs_insmod -S) and LSM/SELinux domain fallbacks for BakaSU, SukiSU-Nova, FinaSU, classic KernelSU, and APatch

### Русский

- Исправлены блокировки mount_ns на 6.12+, 64-битные таймштампы statx, сохранение kstatfs при обновлении kstat, блокировка hide_modules и дренирование mount_mnt
- Ускорены getdents64 (пропуск без правил и для root), open_redirect (фильтр UID-схем до lookup), AT_EMPTY_PATH и O(log N) поиск VMA в sus_map
- Исправлено скрытие дочерних файлов в O_PATH
- Добавлены SYS_reboot-проверка встроенного SUSFS (-S), совместимость inode_setxattr при selinux_hide и фолбэк SELinux-домена для BakaSU, SukiSU-Nova, FinaSU, KernelSU и APatch

## v2.4.0-r21

### English

- Ported upstream no-BTF LSM layout decoder (susfs_layout_code) for 5.10/non-BTF kernels
- Fixed 6.12+ LSM/BTF probe limits (static-call table size >4KB and removed hlist_node list lookup)
- Synced upstream symbol_hide list cleanup (removed ambiguous g_watch and get_user_arg_ptr)
- Fixed Done button label after installing updates in WebUI

### Русский

- Портирован апстримный декодер LSM-смещений из кода ядра (susfs_layout_code) для ядер без BTF (5.10)
- Исправлен поиск структур LSM/BTF на 6.12+ (размер static_calls_table >4KB и отсутствие hlist_node.list)
- Синхронизирована очистка списка symbol_hide (убраны двусмысленные g_watch и get_user_arg_ptr)
- Исправлена подпись кнопки «Готово» после установки обновления в WebUI

## v2.4.0-r20

### English

- Material 3 Expressive single-screen WebUI with tap-for-log status card
- Added in-WebUI update banner, direct ZIP updater, reboot banner and RU/EN changelog viewer
- Updated GitHub Pages with live WebUI showcase, direct ZIP/.ko downloads and dynamic bilingual changelog

### Русский

- Одноэкранный WebUI в стиле Material 3 Expressive (лог открывается тапом по верхней карточке)
- Добавлены уведомление об обновлении, установка ZIP из WebUI, баннер перезагрузки и ченджлог (RU/EN)
- Обновлён сайт с живым макетом WebUI, прямым скачиванием ZIP/.ko и динамическим ченджлогом
