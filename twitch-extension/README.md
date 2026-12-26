# Rift Crown Twitch Extension

Это отдельный viewer-компонент для Twitch Video Component. Он получает только публичное состояние матча через `PUBLIC_API_ORIGIN`; аккаунт Rift Crown и OBS не нужны. `match` и `delay` задаются query-параметрами. Публикация в каталоге и подключение к реальным каналам остаются отдельным решением.

Локальная проверка: открыть `viewer.html?match=demo` через статический сервер, подменить `GET /api/public/matches/demo` ответом из тестового API и проверить waiting/live/offline, переключение матча и задержку.
