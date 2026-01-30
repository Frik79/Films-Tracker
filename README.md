# Films Tracker API

REST API для відстеження фільмів з авторизацією через Google OAuth.

Base URL: `http://localhost:3000`

---

## Авторизація

### Отримання access token

1. Відкрийте в браузері: `GET /auth/google`
2. Виберіть Google акаунт для авторизації
3. Після успішної авторизації отримаєте відповідь:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

### Використання токена

Для захищених ендпоінтів додайте заголовок:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

---

## Ендпоінти

### Films

#### `GET /films`
Отримати всі фільми з жанрами.

**Відповідь:**
```json
[
  {
    "id": 1,
    "title": "Inception",
    "genres": [
      { "id": 1, "name": "Action" },
      { "id": 3, "name": "Sci-Fi" }
    ]
  }
]
```

#### `GET /films/:id`
Отримати фільм за ID.

**Приклад:** `GET /films/1`

**Відповідь:**
```json
{
  "id": 1,
  "title": "Inception",
  "genres": [
    { "id": 1, "name": "Action" },
    { "id": 3, "name": "Sci-Fi" }
  ]
}
```

#### `POST /films`
Створити новий фільм.

**Body:**
```json
{
  "title": "Matrix",
  "genreIds": [1, 3, 5]
}
```

**Примітка:** `genreIds` - опціональний параметр.

#### `PATCH /films/:id`
Оновити фільм.

**Приклад:** `PATCH /films/1`

**Body:**
```json
{
  "title": "The Matrix",
  "genreIds": [1, 3]
}
```

**Примітка:** Можна оновити лише `title`, лише `genreIds`, або обидва параметри.

#### `DELETE /films/:id`
Видалити фільм.

**Приклад:** `DELETE /films/1`

**Відповідь:**
```json
{
  "message": "Фільм \"Matrix\" успішно видалено",
  "id": 1
}
```

---

### Genres

#### `GET /genres`
Отримати всі жанри.

**Відповідь:**
```json
[
  { "id": 1, "name": "Action" },
  { "id": 2, "name": "Drama" },
  { "id": 3, "name": "Sci-Fi" }
]
```

#### `GET /genres/:id`
Отримати жанр за ID.

**Приклад:** `GET /genres/1`

#### `GET /genres/:id/films`
Отримати всі фільми певного жанру.

**Приклад:** `GET /genres/1/films`

**Відповідь:**
```json
{
  "id": 1,
  "name": "Action",
  "films": [
    {
      "id": 1,
      "title": "Matrix",
      "genres": [...]
    }
  ]
}
```

#### `POST /genres`
Створити новий жанр.

**Body:**
```json
{
  "name": "Sci-Fi"
}
```

#### `DELETE /genres/:id`
Видалити жанр.

**Приклад:** `DELETE /genres/1`

---

### User Films

**Всі ендпоінти вимагають авторизації.**

#### `GET /user-films/my`
Отримати всі фільми користувача.

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Відповідь:**
```json
[
  {
    "id": 1,
    "status": "watching",
    "rating": 8,
    "review": "Дуже цікавий фільм",
    "isFavorite": true,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z",
    "film": {
      "id": 1,
      "title": "Inception",
      "genres": [...]
    }
  }
]
```

#### `GET /user-films/favorites`
Отримати улюблені фільми користувача.

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

#### `POST /user-films`
Додати фільм до списку користувача.

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Body:**
```json
{
  "filmId": 1,
  "status": "watching",
  "rating": 8,
  "review": "Дуже цікавий фільм!",
  "isFavorite": true
}
```

**Можливі значення `status`:** `"planned"`, `"watching"`, `"completed"`

**Валідація `rating`:** від 0 до 10

#### `PATCH /user-films/:id`
Оновити фільм у списку користувача.

**Приклад:** `PATCH /user-films/1`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Body:**
```json
{
  "status": "completed",
  "rating": 9,
  "review": "Шедевр!",
  "isFavorite": true
}
```

**Примітка:** Всі поля опціональні - можна оновити лише частину полів.

#### `DELETE /user-films/:id`
Видалити фільм зі списку користувача.

**Приклад:** `DELETE /user-films/1`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

---

### Users

#### `GET /users/me`
Отримати профіль поточного користувача.

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Відповідь:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "name": "John Doe",
  "picture": "https://..."
}
```

---

## Таблиця films_genres

Таблиця `films_genres` - це проміжна Many-to-Many таблиця, яка автоматично керується TypeORM.

**Окремі ендпоінти не потрібні.** Зв'язки керуються через ендпоінти `/films`:
- При створенні/оновленні фільму з `genreIds` - автоматично додаються записи
- При видаленні фільму або жанру - записи автоматично видаляються (CASCADE)
- При отриманні фільму - жанри автоматично включаються у відповідь

---

## Коди відповідей

- `200 OK` - Успішний запит
- `201 Created` - Ресурс створено
- `400 Bad Request` - Невалідні дані
- `401 Unauthorized` - Відсутній або невалідний токен
- `404 Not Found` - Ресурс не знайдено
- `409 Conflict` - Конфлікт (наприклад, жанр з такою назвою вже існує)
- `500 Internal Server Error` - Помилка сервера

---

## Запуск проекту

```bash
# Встановлення залежностей
npm install

# Запуск у режимі розробки
npm run start:dev

# Запуск у production режимі
npm run start:prod
```

---

## База даних

Проект використовує PostgreSQL. Структура БД:
- `films` - фільми
- `genres` - жанри
- `films_genres` - зв'язок між фільмами та жанрами (Many-to-Many)
- `user_films` - фільми користувачів
- `users` - користувачі (створюються автоматично через OAuth)
