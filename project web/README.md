# Lernprogramm PWA

Минималистичное учебное веб-приложение в формате PWA с локальными категориями, серверными вопросами по REST и сохранением рекордов через Node.js.

## Что есть в проекте

- Локальные категории с вопросами в [`questions-data.js`](C:\Users\berez\Desktop\6 семестр\интернет программирование\project codex\questions-data.js)
- Интерфейс и логика MVP в [`app.js`](C:\Users\berez\Desktop\6 семестр\интернет программирование\project codex\app.js)
- PWA-манифест и service worker
- Node.js сервер в [`server.js`](C:\Users\berez\Desktop\6 семестр\интернет программирование\project codex\server.js)
- Серверные рекорды в `server-data/records.json`

## Как устроены вопросы

### Локальные

Локальные вопросы хранятся в `questions-data.js` и доступны offline.

### Серверные

Категория `Server Quiz` загружает вопросы с backend endpoint:

- `GET /api/external-questions?language=de&category=server&limit=10`

Node.js сервер получает данные с внешнего REST API:

- `GET https://vogtserver.de:8888/api/quizzes?page=0`

Если внешний API недоступен, локальные категории продолжают работать, а серверная категория показывает сообщение об ошибке.

Проверка ответа для серверного квиза:

- `POST /api/external-solve/:id`
- проксируется в `POST https://vogtserver.de:8888/api/quizzes/{id}/solve`

## Как устроены рекорды

Сохранение результата выполняется в два шага:

1. Результат сохраняется локально в `localStorage`
2. Затем результат отправляется на Node.js backend:

- `POST /api/records`

Получение серверного leaderboard:

- `GET /api/records?language=de&category=mathe`

## Запуск

```bash
npm start
```

После запуска приложение будет доступно по адресу:

- [http://localhost:3000](http://localhost:3000)

## Настройка внешнего REST API

По умолчанию backend использует:

- `https://vogtserver.de:8888/api/`

Можно переопределить через переменную окружения:

```bash
REMOTE_QUIZ_API_BASE=https://vogtserver.de:8888/api/ npm start
```

## PWA

PWA работает через:

- [`manifest.json`](C:\Users\berez\Desktop\6 семестр\интернет программирование\project codex\manifest.json)
- [`sw.js`](C:\Users\berez\Desktop\6 семестр\интернет программирование\project codex\sw.js)

Локальные ресурсы и категории кешируются для offline-режима. API-запросы к серверу идут по сети и при offline корректно отдают ошибку, не ломая приложение.
