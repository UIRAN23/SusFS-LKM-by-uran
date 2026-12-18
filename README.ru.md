[English](README.md) · **Русский**

# SusFS LKM by uran

Загружаемый модуль ядра (`susfs_guard_lkm`) с реализацией **SUSFS v2.4.0** для `arm64` Android GKI (`android12-5.10` – `android17-6.18`). Синхронизирован с апстримом [`inforcqb/susfs4ksu-lkm`](https://github.com/inforcqb/susfs4ksu-lkm) (`feat/2.4.0` @ `a1c23f8`, PR `#259`/`#260`/`#261`) и приведён к функциональному паритету с [`simonpunk/susfs4ksu`](https://gitlab.com/simonpunk/susfs4ksu) (включая обновления скрытия символов из `96e50cb`).

- **Только загрузчик (Loader-only):** модуль загружает `.ko`, поднимает стандартные supercall-команды `reboot(2)` (`0x55550`–`0x60030`) и узлы `/proc/susfs_*`, не навязывая своих правил скрытия (правилами управляет ваш root-менеджер / `ksu_susfs`).
- **Одноэкранный MD3 WebUI:** карточка статуса, телеметрия драйвера/ядра/скрытности, переключатель ранней загрузки, ручной выбор KMI, пересборка карты хуков (`-P`), копирование диагностики и просмотр `load.log` на одном экране; настройки оформления (язык, тема, Material You / свой цвет, очистка старых правил) — по кнопке шестерёнки в правом верхнем углу.
- **Сайт (EN/RU):** включите GitHub Pages на папке [docs/](docs/).

---

## Поддерживаемые KMI

| Android | Ядро | Цель сборки |
| :--- | :--- | :--- |
| Android 12 | 5.10 | `android12-5.10` |
| Android 13 | 5.10 / 5.15 | `android13-5.10`, `android13-5.15` |
| Android 14 | 5.15 / 6.1 | `android14-5.15`, `android14-6.1` |
| Android 15 | 6.6 | `android15-6.6` |
| Android 16 | 6.12 | `android16-6.12` |
| Android 17 | 6.18 | `android17-6.18` |

---

## Функции SUSFS и паритет с апстримом

| Фича (`CONFIG_KSU_SUSFS_*`) | Supercall / Интерфейс | Реализация в LKM |
| :--- | :--- | :--- |
| `SUS_PATH` (+ `_LOOP`, `_UID_FILTER`) | `0x55550`, `0x55553`, `0x55554`, `/proc/susfs_path` | Lockless RCU dual-hash (`ptr` + `ino`), префильтр `getdents`, `create_gate`, пост-проверка `O_PATH` |
| `SUS_MOUNT` | `0x55561`, `/proc/susfs_hide_mounts` | Источник bind-mount + скрытие в `mountinfo`/`mounts`/`mountstats`/`statx`/`fdinfo` и очистка при `generic_shutdown_super` |
| `SUS_KSTAT` (+ `UPDATE`, `STATICALLY`) | `0x55570`, `0x55571`, `0x55572`, `/proc/susfs_kstat` | `stat`/`fstat`/`statx`/`compat`, `show_map_vma`, `vfs_statfs` (`f_frsize`/`f_flags`), `/proc/<pid>/fdinfo` и `inotify` fdinfo |
| `SUS_MAP` | `0x60020`, `/proc/susfs_map` | Фильтрация `/proc/*/maps`, `smaps`, `map_files`, `fd`, page-walk / GUP |
| `OPEN_REDIRECT` | `0x555c0`, `/proc/susfs_open_redirect` | 5 схем `UID_SCHEME`, подмена в `d_path`, `vfs_statfs`, `maps` и `fdinfo` |
| `SPOOF_UNAME` | `0x55590` | Синхронизация `init_uts_ns` (`uts_sem`) + хуки `newuname` |
| `SPOOF_CMDLINE_OR_BOOTCONFIG` | `0x555b0` | Fixmap-запись указателей `/proc/cmdline` и `/proc/bootconfig` |
| `HIDE_KSU_SUSFS_SYMBOLS` | Автоматически (`CMD_SUSFS_SHOW_ENABLED_FEATURES`) | Скрытие в `/proc/modules`, `/sys/module/*` и `/proc/kallsyms` (префиксы, подстроки и точный список символов KernelSU/SUSFS) |
| `ENABLE_LOG` + `AVC_LOG_SPOOFING` | `0x555a0`, `0x60010`, `/proc/susfs_avc_spoof` | PAC-безопасный stub для `slow_avc_audit` + fallback при конфликте с kprobe |
| `PRIORITY_UID_FILTER` | `0x60030`, `/proc/susfs_priority_uid` | `getpriority`/`setpriority`/`ioprio_get`/`ioprio_set` + автообновление через наблюдатель KernelSU (`O_NOATIME`) |

### Особенности реализации LKM

- **Динамический BTF и скан без BTF в `lsm_hook`:** раскладка `lsm_static_call` / `security_hook_list` читается из BTF устройства вместо предположений compile-time `MAX_LSM_COUNT`/`offsetof()`, с fallback-сканированием для ядер `5.10` без BTF.
- **PAC-безопасные хуки и кэш проб:** ассемблерные entry-стабы для `slow_avc_audit`, `inode_permission` и `generic_shutdown_super`; `susfs_insmod -P`/`-p` кэширует карту inline-хуков в `/data/adb/susfs_probe_map` через приватный instance tracefs.
- **SELinux write-хуки (PR `#260`):** устаревшие LKM-перехваты записи `selinux_hide` удалены — используется нативный `selinux_hide` в KernelSU/менеджере при сохранении ядерного `avc_spoof`.
- **KallRecon (PR `#259`, PR `#261`):** исправление обрезки хвоста 2 МБ и проверка границ таблицы токенов.

---

## Установка

### 1. ZIP-модуль для KernelSU / APatch (рекомендуется)

1. Скачайте `SusFS-LKM-by-uran-<версия>.zip` из раздела [Releases](https://github.com/UIRAN23/SusFS-LKM-by-uran/releases).
2. Прошейте архив в **KernelSU / BakaSU / FinaSU (FolkSU) / SukiSU-Nova / APatch** и перезагрузите устройство.
   - **Горячая установка:** BakaSU, FinaSU и SukiSU-Nova поддерживают нативный `MODULE_HOT_INSTALL_REQUEST` (WebUI обновляется сразу; новый `.ko` загрузится после перезагрузки). В APatch и старых менеджерах `webroot/` синхронизируется напрямую.
   - **Совместимость менеджеров:** поддерживается управление SUSFS v2.4.0 через `0x55550`–`0x60030` (`expose_proc=1`); BakaSU и SukiSU-Nova также поддерживают `0x55554` (`sus_path_uid_filter`). На ядрах `android17-6.18-kg5`/`-kg6` в FinaSU `kmi.sh` автоматически сопоставляет вывод `ksud` с пакетным `android17-6.18`.
3. При необходимости настройте загрузчик в WebUI:
   - **Ранняя загрузка** (`early_load`, включена по умолчанию): загрузка `.ko` до старта Zygote через `/data/adb/post-fs-data.d/00-susfs-guard-lkm.sh`. Отключается в WebUI или файлом `/data/adb/modules/susfs_guard_lkm/no_early_load`.
   - **Выбор KMI вручную:** для обычных GKI-ядер оставьте `Авто` (`kmi_override`).
   - Если в ядре уже есть встроенный SUSFS (`/proc/susfs_path` или `SYS_reboot`-проверка `susfs_insmod -S`), LKM автоматически пропускает загрузку без конфликтов.

### 2. Ручная загрузка отдельного `.ko`

- **Отдельный `.ko`:** скачайте `SusFS-LKM-by-uran-<версия>-<kmi>.ko` под свой KMI при использовании собственного загрузчика `.ko` или CLI. (Менеджеры вроде FinaSU лишь настраивают SUSFS через supercall ABI/модуль и не загружают сторонние `.ko`-файлы сами по себе без ZIP-модуля.)
- **Через консоль:** `ksud insmod <файл>.ko` или `bin/susfs_insmod -p <файл>.ko expose_proc=1` из архива. Выгрузка: `rmmod susfs_guard_lkm`.

---

## Параметры модуля ядра

| Параметр | Назначение |
| :--- | :--- |
| `expose_proc` | Создавать root-узлы управления `/proc/susfs_*` (`bool`, по умолчанию включено) |
| `hide_modules` | Список имён или команды `set`/`add`/`del`/`clear` для скрытия дополнительных `.ko` помимо `susfs_guard_lkm` |
| `su_ctx` / `avc_su_ctx` | SELinux-домены для шлюзов доступа и спуфинга AVC-логов |
| `hide_from_apps` | Применять `sus_path` только к umount-приложениям (`1`) или ко всем процессам (`0`) |
| `priority_filter` | Список пакетов через запятую для `priority_uid_filter` |
| `uname_spoof_enabled` | Включение/отключение подмены `uname` |
| `enable_log` | Базовое логирование (`0`/`1`, переключается на лету через `0x555a0` или `/proc/susfs_enable_log`) |

---

## Сборка в GitHub Actions

Запустите workflow **Build SusFS LKM by uran**:

- **`kernel`**: `universal` (все 8 KMI + ZIP) или конкретный KMI.
- **`publish_release`**: создать GitHub Release (`v2.4.0-rN`) и обновить `update.json` / `changelog.md`.
- **`release_tag`**: необязательный тег (`v2.4.0-rN` или `rN`; при пустом значении увеличивается автоматически).

Изменения в `docs/` и файлах `*.md` не запускают сборку CI.

---

## Апстрим и благодарности

- Основано на [`inforcqb/susfs4ksu-lkm`](https://github.com/inforcqb/susfs4ksu-lkm) ([документация `/proc`-интерфейсов](https://github.com/inforcqb/susfs4ksu-lkm/blob/main/PROC_INTERFACES.md))
- Оригинальный SUSFS: [`simonpunk/susfs4ksu`](https://gitlab.com/simonpunk/susfs4ksu)
- Компоненты: [SukiSU-Ultra](https://github.com/SukiSU-Ultra/SukiSU-Ultra), [KallRecon](https://github.com/Dere3046/KallRecon), [HooKern](https://github.com/Dere3046/HooKern)

## Лицензия

GPL-2.0 — см. [LICENSE](LICENSE). Только для исследований и обучения; используйте на свой риск.
