# Node Express Notes API

A small REST API for notes, built with Express. It stores notes in memory, so restarting the server clears all data. Express is its only dependency, and the tests use Node's built-in test runner.

## Requirements

- Node.js 20 or newer (the tests use the built-in `fetch` and `node --test`)

## Getting started

```bash
npm install
npm start          # http://localhost:3000 (set PORT to change)
npm test           # runs node --test
```

## Project structure

```
app.js                 Express app factory (createApp)
server.js              Starts the HTTP server
config/                Environment-based settings
routes/                Route definitions (/health, /api/notes)
controllers/           Request handlers
middleware/            Validation, JSON checks, logging, 404 and error handling
models/                Note schema/validation and the in-memory NoteStore
utils/                 HttpError, asyncHandler, id and query helpers, logger
tests/                 node:test suites and helpers
```

## Note shape

```json
{
  "id": "6f1c2c7e-9a4b-4c1d-8f53-2b1e0c9a7d10",
  "title": "Shopping list",
  "content": "Milk, eggs, bread",
  "tags": ["personal", "errands"],
  "pinned": false,
  "createdAt": "2026-12-03T10:00:00.000Z",
  "updatedAt": "2026-12-03T10:00:00.000Z"
}
```

| Field     | Type     | Rules                                                     |
|-----------|----------|-----------------------------------------------------------|
| `title`   | string   | Required, trimmed, 1–200 characters                       |
| `content` | string   | Optional, up to 10,000 characters, defaults to `""`       |
| `tags`    | string[] | Optional, up to 20 tags; trimmed, lowercased, de-duplicated |
| `pinned`  | boolean  | Optional, defaults to `false`                             |

Any other field in the request body is rejected with a 400 error.

## Endpoints

| Method | Path              | Description                               | Success |
|--------|-------------------|-------------------------------------------|---------|
| GET    | `/health`         | Health check and note count               | 200     |
| GET    | `/api/notes`      | List notes (pinned first, then newest)    | 200     |
| GET    | `/api/notes/:id`  | Get one note                              | 200     |
| POST   | `/api/notes`      | Create a note                             | 201     |
| PUT    | `/api/notes/:id`  | Replace a note (omitted fields reset)     | 200     |
| PATCH  | `/api/notes/:id`  | Update only the fields you send           | 200     |
| DELETE | `/api/notes/:id`  | Delete a note                             | 204     |

`GET /api/notes` accepts these query parameters:

- `search`: a case-insensitive match on the title or content
- `tag`: an exact tag match
- `pinned`: `true` or `false`

### Examples

```bash
curl -X POST localhost:3000/api/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"Groceries","tags":["home"]}'

curl "localhost:3000/api/notes?tag=home&search=groc"

curl -X PATCH localhost:3000/api/notes/<id> \
  -H "Content-Type: application/json" \
  -d '{"pinned":true}'

curl -X DELETE localhost:3000/api/notes/<id>
```

## Responses

When a request succeeds, the body puts the result under `data`. List responses also include a `count`:

```json
{ "data": [ ... ], "count": 2 }
```

Every error uses the same format:

```json
{ "error": { "status": 400, "message": "Validation failed", "details": ["title is required ..."] } }
```

| Status | When                                               |
|--------|----------------------------------------------------|
| 400    | Validation errors, malformed JSON, malformed id     |
| 404    | Unknown note id or route                           |
| 413    | Body larger than 100 KB                            |
| 415    | A write request without `Content-Type: application/json` |
| 500    | Unexpected errors (the message is hidden from the client) |
