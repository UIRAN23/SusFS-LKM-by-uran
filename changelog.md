# Changelog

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
