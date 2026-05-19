# Tasks API — Lab 2

A full-featured REST API for task management built with Node.js, Express, and SQLite.

## Features
- ✅ Full CRUD operations
- ✅ Filter by `completed` and `priority`
- ✅ Input validation with clear error messages
- ✅ Bearer token authentication middleware
- ✅ SQLite database (persistent, no setup needed)
- ✅ Pagination (`page` & `limit`)
- ✅ Sorting by any field, asc or desc
- ✅ Due dates + overdue task filtering

---

## How to Run

```bash
# 1. Install dependencies
npm install

# 2. Start the server (default port 4000)
npm start

# Optional: use a custom token or port
API_TOKEN=mysecret PORT=5000 node server.js
```

---

## Authentication

Every `/api/*` request needs a Bearer token in the `Authorization` header:

```
Authorization: Bearer lab2-secret-token
```

---

## Endpoints

### Health Check
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/` | ❌ | Server status |

### Tasks
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/tasks` | ✅ | List all tasks (supports filters, sort, pagination) |
| GET | `/api/tasks/:id` | ✅ | Get a single task |
| POST | `/api/tasks` | ✅ | Create a new task |
| PUT | `/api/tasks/:id` | ✅ | Update a task (partial updates supported) |
| DELETE | `/api/tasks/:id` | ✅ | Delete a task |

---

## Query Parameters for `GET /api/tasks`

| Param | Values | Description |
|-------|--------|-------------|
| `completed` | `true` / `false` | Filter by completion status |
| `priority` | `low` / `medium` / `high` | Filter by priority |
| `overdue` | `true` | Only tasks past their due date |
| `sort` | `priority` / `due_date` / `created_at` / `title` | Sort column |
| `order` | `asc` / `desc` | Sort direction (default: `asc`) |
| `page` | number | Page number (default: `1`) |
| `limit` | number | Items per page, max 100 (default: `10`) |

---

## Task Object

```json
{
  "id": 1,
  "title": "Buy groceries",
  "completed": false,
  "priority": "high",
  "due_date": "2025-12-31",
  "created_at": "2025-05-19T10:00:00",
  "updated_at": "2025-05-19T10:00:00"
}
```

**Field rules:**
- `title` — required, non-empty string
- `priority` — `"low"` | `"medium"` | `"high"` (default: `"medium"`)
- `completed` — boolean (default: `false`)
- `due_date` — ISO-8601 date string, e.g. `"2025-12-31"` (optional)

---

## curl Examples

```bash
TOKEN="Authorization: Bearer lab2-secret-token"

# Create a task
curl -X POST http://localhost:4000/api/tasks \
  -H "$TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"Buy groceries","priority":"high","due_date":"2025-12-31"}'

# List all tasks
curl http://localhost:4000/api/tasks -H "$TOKEN"

# Filter: high-priority incomplete tasks
curl "http://localhost:4000/api/tasks?priority=high&completed=false" -H "$TOKEN"

# Overdue tasks
curl "http://localhost:4000/api/tasks?overdue=true" -H "$TOKEN"

# Sort by priority desc, page 2, 5 per page
curl "http://localhost:4000/api/tasks?sort=priority&order=desc&page=2&limit=5" -H "$TOKEN"

# Update a task
curl -X PUT http://localhost:4000/api/tasks/1 \
  -H "$TOKEN" -H "Content-Type: application/json" \
  -d '{"completed":true}'

# Delete a task
curl -X DELETE http://localhost:4000/api/tasks/1 -H "$TOKEN"
```

---

## Error Responses

| Status | Meaning |
|--------|---------|
| 400 | Validation error — check the `messages` array |
| 401 | Missing or malformed Authorization header |
| 403 | Invalid token |
| 404 | Task or route not found |
| 500 | Unexpected server error |