# REST API — Cheat Sheet

> **In one line:** a way to design web APIs where each *thing* has a URL and you act on it with HTTP methods, usually exchanging JSON.

## Resources and stateless requests

- **Resources** — things with URLs: `/users/42`.
- **Stateless** — every request carries everything needed (like the auth token); the server keeps no session.
- **Standard methods** — GET, POST, PUT, PATCH, DELETE.
- **Cacheable** — responses say if they can be cached.

> **Example** A mobile client requests `GET /orders/7` with its credentials. Any available API instance can process the request.

## HTTP methods and idempotency

| Method | Does | Safe to repeat? |
|---|---|---|
| GET | read | ✅ |
| POST | create | ❌ (creates again) |
| PUT | replace the whole thing | ✅ |
| PATCH | change some fields | not always |
| DELETE | remove | ✅ |
- **Idempotent** — doing it many times has the same result as doing it once.

> **Example** Send `PUT /profiles/7` twice with the same complete profile. The desired stored profile is the same after both calls.

## HTTP response codes

- **200** OK · **201** Created · **204** No Content (success, nothing to return)
- **301** moved permanently · **304** not modified (use your cache)
- **400** bad input · **401** not logged in · **403** not allowed · **404** not found · **409** conflict · **422** validation failed · **429** too many requests
- **500** server error · **502** bad gateway · **503** unavailable · **504** gateway timeout

> **Example** A successful `POST /orders` can return `201 Created` with `Location: /orders/7`. A later lookup returns `200 OK`.

## Resource paths and query parameters

```
GET    /api/v1/users?status=active&page=2    list (filters in the query)
GET    /api/v1/users/42                      one user
POST   /api/v1/users                         create
PATCH  /api/v1/users/42                      update some fields
DELETE /api/v1/users/42                      delete
GET    /api/v1/users/42/orders               a user's orders
```
- Plural nouns, lowercase, no verbs (`/getUsers` ❌).

> **Example** `GET /customers/7/orders?status=paid` selects customer 7's orders, then filters by payment status.

## Pagination and cursors

- **Offset** — `?page=3&size=20`. Simple; slow on huge tables.
- **Cursor** — `?after=abc123`. Fast and stable for feeds.

> **Example** A chat history loads the 30 newest messages first, then uses a cursor to request older messages without shifting when a new message arrives.

## API versioning

- In the URL (`/v1/`) — most common. Or a header.
- Adding fields is fine; removing/renaming needs a new version.

> **Example** An older mobile app expects a single address string. Keep that contract available while new clients move to structured address fields.

## Error responses

Return the same shape every time, e.g.:
```json
{ "status": 422, "title": "Invalid input", "detail": "email is required" }
```

> **Example** A missing email can return `400` with a field name and a short explanation. The client highlights the right input.

## Authentication and object permissions

HTTPS always · tokens (OAuth2/JWT) · validate every input · rate limiting · CORS rules · check the user owns the data they ask for · never return stack traces.

> **Example** A signed-in customer can read their own receipt. The API checks ownership even if the caller supplies an order ID directly.

## Retries and rate limits

- **Idempotency key** — a header that makes retrying a POST (payment) safe.
- **ETag** — version tag for caching (304) and safe updates (412 if changed).
- Compression, caching headers, async jobs (`202 Accepted` + status URL).

> **Example** If a payment response is lost, reuse the purchase's idempotency key. The API can look up the stored result and avoid a second charge.

## REST vs GraphQL vs gRPC

- **REST** — simple, cache-friendly; public APIs.
- **GraphQL** — one endpoint, the client picks exactly the fields it needs.
- **gRPC** — fast binary calls between services (Protobuf, HTTP/2).
- Also: **WebSocket** (two-way live), **Webhook** (server calls you when something happens).

> **Example** Use a REST resource for an order. A dashboard may benefit from GraphQL selection. Two internal services might use a typed gRPC contract.
