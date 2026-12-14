# ФК «Барс» Иссык-Куль — сайт клуба

Сайт футбольного клуба «Барс» из Каракола: состав, матчи, новости, история. Языки: русский (по умолчанию), кыргызский, английский.

**Стек:** Next.js 15.4 (App Router, TS strict) · Tailwind CSS 4 · Payload CMS 3 + PostgreSQL · next-intl · React Three Fiber, GSAP, Lenis (3D и анимации — этапы 3–4).

> Next закреплён на `15.4.11`: Payload 3.96 поддерживает Next 15 только до 15.4.x (или 16.4.5+).

## Быстрый старт

```bash
npm install
cp .env.example .env.local        # задайте PAYLOAD_SECRET (≥ 32 символа) и пароль админа
npm run db:local                  # локальный PostgreSQL без Docker (держите запущенным)
#   или: docker compose up -d     # PostgreSQL 17 в Docker, порт 5433
npm run seed                      # демо-админ + реальные данные клуба
npm run dev                       # http://localhost:3000, админка — /admin
```

Повторный seed с очисткой: `SEED_RESET=1 npm run seed`.

| Скрипт                                  | Что делает                                                          |
| --------------------------------------- | ------------------------------------------------------------------- |
| `dev` / `build` / `start`               | разработка, сборка, запуск                                          |
| `typecheck`, `lint`, `format`           | проверки и форматирование                                           |
| `db:local`                              | PostgreSQL 17 через `embedded-postgres`, данные в `~/.bars-pgdata`  |
| `seed`                                  | заполнение CMS (`scripts/seed.ts`, данные в `scripts/seed-data.ts`) |
| `generate:types` / `generate:importmap` | типы `payload-types.ts` и import map админки                        |

CLI Payload запускается с `--use-swc`: на Node 24 загрузчик tsx ломает `undici`.

## CMS

Коллекции (`payload/collections`): **Players**, **Matches**, **News** (черновики), **Coaches**, **Timeline**, **Media** (WebP q78: 400/800/1600 + портрет 900×1200), **Users**. Текстовые поля локализованы (ru/ky/en).

Роли: `admin` — всё, включая пользователей; `editor` — контент. Первый созданный аккаунт автоматически становится admin. Права проверены локально: редактор не может повысить себе роль, анонимы не видят черновики и не загружают файлы.

Запросы для страниц — `lib/cms.ts` (Local API, без HTTP).

## Данные

Состав 2026/27, результаты сезона 2026 и история — с [bars-issykkul-fc.kg](https://bars-issykkul-fc.kg). Главный тренер — Франсеск Бонет (с 14.01.2026). Полные имена указаны только там, где их подтверждает второй источник; спорные записи помечены в поле «Источник данных» у игрока. Фото игроков загружаются через админку (портрет 3:4); пока фото нет, показывается силуэт.

## Деплой: Vercel + Neon

Сайт работает на Vercel, база — Postgres в Neon, загруженные файлы — в Vercel Blob.
Схема базы в проде меняется только миграциями из `migrations/` (локально Payload
обновляет схему сам).

1. **Neon** (neon.tech): создать проект, скопировать строку подключения
   `postgresql://…?sslmode=require`.
2. **Vercel** (vercel.com): Add New → Project → импортировать репозиторий с GitHub.
   - Build Command: `npm run ci` (сначала миграции, потом сборка).
   - Environment Variables:
     - `DATABASE_URI` — строка из Neon;
     - `PAYLOAD_SECRET` — новая случайная строка, 64 символа:
       `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
   - Deploy.
3. **Vercel → Storage → Create → Blob**, подключить к проекту (добавит
   `BLOB_READ_WRITE_TOKEN`), затем Redeploy.
4. **Перенос данных с локального сайта.** Локально должны работать `npm run db:local`
   и `npm run dev`. Создайте `.env.production.local` (в git не попадает) с теми же
   `DATABASE_URI`, `PAYLOAD_SECRET`, `BLOB_READ_WRITE_TOKEN` и
   `NEXT_PUBLIC_SITE_URL=https://<ваш-домен>.vercel.app`, затем:
   ```
   npm run prod:migrate
   npm run prod:transfer
   ```
   Скрипт копирует медиа, игроков, тренеров, историю, матчи и новости на трёх языках.
   В непустую базу он не пишет (повтор: `FORCE=1`).
5. Откройте `https://<домен>/admin`, создайте первого администратора, затем в Vercel
   нажмите Redeploy, чтобы страницы пересобрались с данными.

Новые миграции после изменения коллекций: `npm run migrate:create -- <имя>`, закоммитить,
при деплое `npm run ci` применит их сам.

## Структура

```
app/[locale]/(site)/   страницы сайта          app/(payload)/   админка и REST API
components/ui|layout|sections|3d               payload/         коллекции, доступы
lib/                   cms.ts, site.ts, fonts   messages/        переводы ru / ky / en
scripts/               seed, dev-db             raw/             исходники медиа (в .gitignore)
```

Дизайн: тёмная «ночь над Иссык-Кулем», один акцент — небесно-голубой из эмблемы (`#47A4E3`), шрифты Unbounded + Inter. Токены — `app/globals.css`, витрина — `/design-system` (не индексируется).

Оформление по методике [unslop](https://github.com/heydamir/unslop) (Damir Sokolovsky, CC BY 4.0).
