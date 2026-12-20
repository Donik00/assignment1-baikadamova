# Assignment 1 - Server-Side Programming Fundamentals with Node.js

A small JSON API in pure Node.js (no Express, no frameworks). Data is stored in `data/events.json`.

## Student

| | |
|---|---|
| Full name | Sabira Baikadamova |
| Group | SE-2533 |
| Last digit of student ID | 5 |
| Variant | 5 - Events (`/api/events`) |

## Resource: Event

| Field | Type | Required |
|---|---|---|
| title | string, not empty | yes |
| city | string, not empty | yes |
| date | string, `YYYY-MM-DD` | yes |
| capacity | integer, > 0 | no |

`id`, `createdAt` and `updatedAt` are set by the server only. Filter: `city` (case-insensitive exact match).

## How to install and run

Requires Node.js 22 or newer.

```bash
npm install      # no dependencies, creates package-lock.json
npm start        # runs the server on http://localhost:3000
npm run dev      # runs the server and restarts it on file changes
```

The port can be changed with the `PORT` environment variable: `PORT=4000 npm start`.

## Project structure

```
src/
  server.js    creates the server, request logger, top-level error handling
  router.js    matches method + path to a handler, 404 and 405
  handlers.js  one function per endpoint
  storage.js   readAll() / writeAll() with fs/promises
  validate.js  validation rules for events
  utils.js     sendJson(), sendError(), parseBody()
data/events.json                       sample data (5 events)
postman/assignment1.postman_collection.json
```

## Endpoints

| Method | Path | Action | Success | Errors |
|---|---|---|---|---|
| GET | `/` | API info | 200 | - |
| GET | `/api/events` | List all events, optional `?city=` | 200 | - |
| GET | `/api/events/:id` | Get one event | 200 | 404 |
| POST | `/api/events` | Create an event | 201 + Location | 400 |
| PUT | `/api/events/:id` | Replace an event | 200 | 400, 404 |
| PATCH | `/api/events/:id` | Update only the fields sent | 200 | 400, 404 |
| DELETE | `/api/events/:id` | Delete an event | 204 | 404 |

Unknown path returns 404. A known path with an unsupported method returns 405 with an `Allow` header.

## curl examples

```bash
# API info
curl http://localhost:3000/

# List all events
curl http://localhost:3000/api/events

# Filter by city
curl "http://localhost:3000/api/events?city=almaty"

# Get one event
curl http://localhost:3000/api/events/a1b2c3d4-0001-4a1b-8c1d-000000000001

# Create an event
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{"title": "AITU Hackathon", "city": "Astana", "date": "2027-03-15", "capacity": 200}'

# Replace an event
curl -X PUT http://localhost:3000/api/events/a1b2c3d4-0002-4a1b-8c1d-000000000002 \
  -H "Content-Type: application/json" \
  -d '{"title": "Jazz Live", "city": "Almaty", "date": "2027-02-15", "capacity": 300}'

# Update only some fields
curl -X PATCH http://localhost:3000/api/events/a1b2c3d4-0003-4a1b-8c1d-000000000003 \
  -H "Content-Type: application/json" \
  -d '{"capacity": 120}'

# Delete an event
curl -X DELETE http://localhost:3000/api/events/a1b2c3d4-0004-4a1b-8c1d-000000000004
```

## Response format

- One record: `{ "data": { ... } }`
- A list: `{ "count": 2, "data": [ ... ] }`
- An error: `{ "error": { "status": 400, "message": "Validation failed", "details": ["title is required"] } }`

## AI usage statement

Claude (Anthropic) was used as a tutor: to explain the assignment, Node.js concepts (http, fs/promises, routing, async/await), and to help write and check the code step by step.
