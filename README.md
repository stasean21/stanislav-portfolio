# Stanislav Portfolio

Локальный Next.js-проект для лендинга и админки портфолио.

## Локальный запуск

```bash
npm run dev
```

Открыть:

- `http://localhost:3000`
- `http://localhost:3000/admin`

## Подготовка под Supabase и Cloudinary

В проект уже добавлены:

- `.env.example`
- [`lib/env.ts`](./lib/env.ts)
- [`lib/supabase-config.ts`](./lib/supabase-config.ts)
- [`lib/cloudinary-config.ts`](./lib/cloudinary-config.ts)

### 1. Создай `.env.local`

Скопируй шаблон:

```bash
cp .env.example .env.local
```

Заполни значения в `.env.local`.

### 2. Что брать из Supabase

В Supabase открой:

`Project Settings` → `API`

Нужны поля:

- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

Важно:

- `NEXT_PUBLIC_*` можно использовать на клиенте
- `SUPABASE_SERVICE_ROLE_KEY` только на сервере, никогда не выводить в браузер

### 3. Что брать из Cloudinary

В Cloudinary открой:

`Dashboard`

Нужны поля:

- `Cloud name` → `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
- unsigned upload preset → `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`
- `API Key` → `CLOUDINARY_API_KEY`
- `API Secret` → `CLOUDINARY_API_SECRET`

Если хочешь загружать файлы без серверной подписи, создай unsigned preset:

`Settings` → `Upload` → `Upload presets`

И запиши его в:

- `CLOUDINARY_UPLOAD_PRESET`

### 4. Установка SDK

Когда будешь готов подключать реальные запросы, установи пакеты:

```bash
npm install @supabase/supabase-js cloudinary
```

### 5. Как использовать в коде

Для чтения конфигурации:

```ts
import { getSupabaseBrowserConfig, getSupabaseServerConfig } from "@/lib/supabase-config";
import { getCloudinaryBrowserConfig, getCloudinaryServerConfig } from "@/lib/cloudinary-config";
```

Пример:

```ts
const supabase = getSupabaseBrowserConfig();
const cloudinary = getCloudinaryServerConfig();
```

## Рекомендуемая схема дальше

### Supabase

Хранить:

- тексты лендинга
- настройки админки
- список работ
- ссылки на изображения и видео
- порядок карточек

### Cloudinary

Хранить:

- изображения портфолио
- видео
- превью

## Следующий практический шаг

После заполнения `.env.local` я могу сразу сделать:

1. серверные route handlers для загрузки в Cloudinary
2. сохранение контента из `/admin` в Supabase вместо `localStorage`
3. базовую схему таблиц Supabase
