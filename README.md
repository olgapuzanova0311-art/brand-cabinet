# Личный кабинет клиента бренда

Мобильный веб-кабинет для клиентов бренда: каталог товаров, заявки, программа лояльности
с бонусами и кэшбэком, контент бренда и ссылки на соцсети.

## Структура проекта

Монорепозиторий с двумя независимыми сервисами — предназначен для деплоя на Railway,
где backend и frontend разворачиваются как отдельные сервисы из одного GitHub-репозитория.

```
brand-cabinet/
├── backend/                # FastAPI + SQLAlchemy 2.0 + PostgreSQL (или SQLite локально)
│   ├── app/
│   │   ├── main.py         # точка входа FastAPI, подключение роутеров, CORS
│   │   ├── config.py       # переменные окружения
│   │   ├── database.py     # подключение к БД, фолбэк на SQLite
│   │   ├── models.py       # Client, Product, Order, BonusEvent
│   │   ├── schemas.py      # Pydantic-схемы
│   │   ├── auth.py         # хеширование паролей, JWT
│   │   ├── deps.py         # зависимости FastAPI (текущий клиент, admin_key)
│   │   ├── yandex_sync.py  # синхронизация заявок/бонусов с Яндекс.Диском
│   │   └── routers/        # auth, me, products, orders, admin
│   ├── requirements.txt
│   ├── railway.json
│   └── .env.example
│
├── frontend/                # React + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── api/client.ts   # обёртка над fetch, JWT из localStorage
│   │   ├── context/AuthContext.tsx
│   │   ├── components/     # BottomNav, ProtectedRoute, OrderModal, PageLayout
│   │   └── pages/           # Register, Login, Dashboard, Catalog, Orders, Bonuses, Profile, Content, Social
│   ├── package.json
│   ├── tailwind.config.js
│   ├── railway.json
│   └── .env.example
│
└── README.md
```

## Технический стек

- **Backend**: Python, FastAPI, SQLAlchemy 2.0, PostgreSQL (`DATABASE_URL`, фолбэк на SQLite локально), JWT (python-jose), bcrypt (passlib)
- **Frontend**: React + TypeScript + Vite + Tailwind CSS, react-router-dom, lucide-react
- **Синхронизация**: Yandex Disk REST API (см. `backend/app/yandex_sync.py`)

## Локальный запуск

### Backend

```bash
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Без `DATABASE_URL` backend автоматически использует локальный файл SQLite (`local.db`).

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Создайте `frontend/.env` на основе `.env.example` и укажите `VITE_API_URL=http://localhost:8000`.

## Деплой на Railway

Проект разворачивается как **три сервиса** внутри одного Railway-проекта, из одного GitHub-репозитория.

### 1. Подготовка репозитория

Залейте содержимое этой папки (`brand-cabinet/`) в GitHub-репозиторий — она должна быть корнем репозитория
(или используйте Root Directory ниже, если положили её в подпапку).

### 2. PostgreSQL

В Railway-проекте: **New → Database → Add PostgreSQL**. Railway создаст сервис Postgres
и сам сгенерирует переменную `DATABASE_URL` внутри него.

### 3. Backend-сервис

**New → GitHub Repo** → выберите репозиторий.

- **Settings → Root Directory**: `backend`
- Railway обнаружит `backend/railway.json` и соберёт сервис через Nixpacks
- Start command уже задан в `railway.json`: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

**Переменные окружения backend-сервиса** (Settings → Variables):

| Переменная | Значение | Откуда взять |
|---|---|---|
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` | Railway Reference — в разделе Variables нажмите "+ New Variable" → "Add Reference" → выберите сервис Postgres → `DATABASE_URL` |
| `SECRET_KEY` | любая случайная строка | сгенерировать, например: `openssl rand -hex 32` |
| `ADMIN_KEY` | любая случайная строка | сгенерировать аналогично, хранить в секрете — используется в query-параметре `/admin/*` эндпоинтов |
| `WELCOME_BONUS` | `100` (по умолчанию) | опционально, можно не задавать |
| `CASHBACK_PERCENT` | `5` (по умолчанию) | опционально, можно не задавать |
| `YANDEX_DISK_TOKEN` | OAuth-токен Яндекс.Диска | получить на [oauth.yandex.ru](https://oauth.yandex.ru/) — создать приложение с правом **"Запись в любом месте на Диске"** (`cloud_api:disk.write`), авторизовать и скопировать токен. Если не задать — синхронизация с Диском просто отключена, приложение работает без неё |

После деплоя скопируйте публичный домен backend-сервиса (Settings → Networking → Generate Domain).

### 4. Frontend-сервис

**New → GitHub Repo** → тот же репозиторий ещё раз.

- **Settings → Root Directory**: `frontend`
- Build: `npm run build` (через `frontend/railway.json`)
- Start command: `npm run preview -- --host --port $PORT`

**Переменные окружения frontend-сервиса**:

| Переменная | Значение | Откуда взять |
|---|---|---|
| `VITE_API_URL` | публичный домен backend-сервиса, например `https://your-backend.up.railway.app` | скопировать из Settings → Networking backend-сервиса (без `/` на конце) |

⚠️ `VITE_API_URL` — переменная сборки (Vite подставляет её в бандл на этапе `npm run build`),
поэтому после первого задания или изменения этой переменной нужно передеплоить frontend-сервис,
чтобы значение попало в собранные файлы.

Сгенерируйте публичный домен и для frontend-сервиса (Settings → Networking → Generate Domain).

### 5. Сузить CORS (перед реальным продакшеном)

В `backend/app/main.py` замените `allow_origins=["*"]` на список конкретных доменов фронтенда,
например `["https://your-frontend.up.railway.app"]`.

## API — краткий обзор

| Метод | Путь | Описание |
|---|---|---|
| POST | `/auth/register` | регистрация, начисляет приветственный бонус |
| POST | `/auth/login` | вход, возвращает JWT |
| GET | `/me` | данные текущего клиента |
| PATCH | `/me` | редактирование имени/телефона |
| GET | `/me/bonuses` | история бонусов клиента |
| GET | `/me/orders` | заявки клиента |
| GET | `/products?collection=...` | список товаров с опциональным фильтром |
| POST | `/orders` | создание заявки |
| GET | `/admin/orders?admin_key=...` | все заявки (админ) |
| PATCH | `/admin/orders/{id}/status?admin_key=...` | смена статуса заявки, начисляет кэшбэк при переходе в `done` |
| POST | `/admin/products?admin_key=...` | добавление товара |
| POST | `/admin/sync-all?admin_key=...` | полная пересинхронизация истории с Яндекс.Диском |

## Что нужно донастроить (TODO)

Список того, что помечено как TODO в коде и требует ваших реальных значений:

- **Фирменные цвета** — `frontend/tailwind.config.js` (`brand`, `brand.accent`) — сейчас нейтральные плейсхолдеры
- **Ссылки на соцсети** — `frontend/src/pages/Social.tsx` (константа `SOCIAL_LINKS`)
- **Контент бренда** — `frontend/src/pages/Content.tsx` (константа `CONTENT_ITEMS`) — сейчас захардкожен, в будущем стоит вынести на backend/CMS
- **Баннер акции** на Dashboard — сейчас статичная заглушка в `frontend/src/pages/Dashboard.tsx`
- **Процент кэшбэка и размер приветственного бонуса** — значения по умолчанию 5% и 100, задаются через `CASHBACK_PERCENT` и `WELCOME_BONUS`, финальные цифры нужно согласовать с бизнесом
- **CORS** — сузить `allow_origins` в `backend/app/main.py` перед продакшеном
- **Реальные товары** — добавляются через `POST /admin/products` (сейчас в базе пусто)

## Что дальше (после MVP)

- **Уровни программы лояльности** — например Silver / Gold / Platinum с разным % кэшбэка в зависимости от суммарных трат
- **Реферальная программа** — бонусы за приглашённых друзей (нужна реферальная ссылка/код и её отслеживание в `Client`)
- **Push-уведомления** — о смене статуса заявки и начислении бонусов (Web Push API или интеграция с сервисом рассылок)
- **Личный кабинет администратора** — сейчас админ-эндпоинты защищены только `ADMIN_KEY` и вызываются напрямую; для реального использования стоит сделать отдельный UI
- **Настоящая интеграция с Яндекс.Таблицами** — если Яндекс когда-нибудь откроет публичный API записи, можно уйти от обходного пути через .xlsx-файлы на Диске
- **Пагинация** каталога и списков заявок/бонусов при росте количества данных
- **Email-уведомления** при регистрации и смене статуса заказа
