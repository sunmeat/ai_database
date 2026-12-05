# Database AI Lab

> Мінілабораторія для студентів, які створюють вебзастосунки за допомогою AI-асистентів.

[![Відкрити лабораторію](https://img.shields.io/badge/Database%20AI%20Lab-Відкрити-0d9488?style=for-the-badge)](https://sunmeat.github.io/ai_database/)

**[Перейти до лабораторії →](https://sunmeat.github.io/ai_database/)**

Односторінковий україномовний навчальний ресурс від [Alex Lessons](https://alex-lessons.me/). Практичний маршрут від підключення хмарної бази до розуміння реляційної моделі та SQL. Не потребує реєстрації, встановлення додаткових програм або проходження тем у визначеному порядку.

## Зміст

| Розділ | Тем | Що всередині |
|---|---:|---|
| [01 · Firebase та Vercel](https://sunmeat.github.io/ai_database/#firebase-section) | 9 | Firestore, Realtime Database, конфігурація, Firebase Auth, правила доступу та розгортання |
| [02 · Зберігання фото, відео та аудіо](https://sunmeat.github.io/ai_database/#media-section) | 7 | Cloudinary, Cloudflare R2, Backblaze B2, Supabase Storage, авторські права |
| [03 · Альтернативні хмарні БД](https://sunmeat.github.io/ai_database/#alternatives-section) | 19 | Supabase (докладний практикум), Neon, MongoDB Atlas, Turso, Upstash Redis |
| [04 · Теорія баз даних](https://sunmeat.github.io/ai_database/#theory-section) | 10 | Моделі БД, ключі, зв’язки, нормалізація, ACID, SQL |

## Можливості

- 45 тем на одній сторінці, єдине бічне меню та підсвічування поточного блоку.
- Плавний перехід до початку теми; прямі посилання на будь-який розділ.
- Позначення опрацьованих тем і загальний прогрес. Налаштування та прогрес зберігаються у localStorage конкретного браузера.
- Світла й темна теми, адаптивний інтерфейс, висувне меню на мобільних пристроях.
- 44 ілюстрації: скриншоти, приклади та 13 авторських векторних схем; приклади SQL і готові промпти з копіюванням.
- Зовнішні посилання та ілюстрації відкриваються в окремих вкладках.

## AI-асистенти

Завдання можна виконувати зі звичайними ChatGPT, Claude або Google AI Studio, у тому числі на безкоштовних тарифах у межах їхніх можливостей. Платний агент не є обов’язковим. Контекстні промпти українською допомагають налаштувати БД, авторизацію, сховище, правила доступу й розібратися з SQL. Результат потрібно перевіряти самостійно.

## Технології

HTML5, CSS, JavaScript без фреймворків і залежностей. GitHub Pages — статичний хостинг без сервера та збірки. Немає необхідності підключати власну БД до самої лабораторії: інструкції призначені для окремих студентських проєктів.

```text
index.html               Єдина сторінка лабораторії
assets/cloud-lab-v3.css   Адаптивна візуальна система
assets/course-v2.js       Навігація, прогрес, тема та взаємодії
assets/lab-mark.svg       Іконка лабораторії
images/                  Скриншоти та ілюстрації
images/theory/           Векторні схеми теорії БД
firebase/, media/        Сумісність зі старими адресами
alternatives/, supabase/
theory/
```

## Локальний запуск

```bash
git clone https://github.com/sunmeat/ai_database.git
cd ai_database
python -m http.server 8000
```

Відкрити [http://localhost:8000/](http://localhost:8000/). Для GitHub Pages: Settings → Pages → Deploy from a branch → `main` → `/ (root)`.

## Інші лабораторії

[Android AI Lab](https://sunmeat.github.io/ai_android/) · [Windows AI Lab](https://sunmeat.github.io/ai_windows/) · [Alex Lessons](https://alex-lessons.me/)

Навчальний матеріал. Тарифи та інтерфейси хмарних сервісів можуть змінюватися; актуальні умови слід перевіряти в офіційній документації.
