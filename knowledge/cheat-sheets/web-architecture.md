# Web Architecture — Cheat Sheet

> **In one line:** how the pieces of a web app fit together — browser, servers, APIs, caches — and where the page gets built.

## What happens when you open a URL

1. **DNS** turns the name into an IP address.
2. **TCP + TLS** — open a secure connection.
3. The request goes through a CDN / load balancer to the server.
4. The server builds a response (often using a cache and a database).
5. The browser parses HTML and CSS, runs JavaScript, and paints the page.

> **Example** Opening a product link resolves the host, connects to the server and fetches HTML. The browser also requests the stylesheet and product picture.

## Client rendering, server rendering and static pages

- **CSR (client-side rendering)** — the browser builds the page with JavaScript. Great for apps behind login; slower first load, weaker SEO.
- **SSR (server-side rendering)** — the server builds HTML for each request. Fast first view, good SEO; more server work.
- **SSG (static site generation)** — HTML built once at build time. Fastest; needs a rebuild to change.
- **ISR** — static pages rebuilt in the background now and then.
- **Hydration** — JavaScript "wakes up" server-made HTML so it becomes interactive.

> **Example** A news article can arrive as ready-to-read HTML. Live comments can load separately after the page appears.

## Frontend architecture

- **SPA** — one page; JavaScript switches views. **MPA** — a new page from the server for each URL.
- **Micro-frontends** — different teams own different parts of the UI.
- **State** — UI state (in a component), app state (a store), server state (cached API data, e.g. React Query).
- **BFF (Backend for Frontend)** — a small API made for one frontend.

> **Example** A customer profile screen can reuse an address component from checkout and share a service for saved addresses.

## Backend architecture

Layered (controller → service → repository) · monolith · microservices · serverless functions · event-driven.

> **Example** A small team can ship catalog and checkout together. A larger team may isolate checkout to release and scale it independently.

## Request, stream or live connection

- **REST** — resources and HTTP methods.
- **GraphQL** — the client asks for exactly the fields it needs.
- **gRPC** — fast binary calls between services.
- **WebSocket** — two-way live connection (chat, games).
- **SSE** — server pushes updates one way (live scores, notifications).
- **Webhook** — a server calls your server when something happens.

> **Example** Fetch a receipt once with HTTP. Use server-sent events for live delivery updates or WebSockets for two-way chat.

## Caching layers

Browser cache → **Service Worker** → **CDN** → reverse proxy → app cache → Redis → database.
- Give static files hashed names (`app.3f9a.js`) and cache them for a long time.

> **Example** A public product photo can be reused by a CDN. A private receipt needs access checks and a different caching policy.

## Horizontal and vertical scaling

- Stateless servers behind a **load balancer**; sessions in Redis or tokens.
- **Reverse proxy** (Nginx) — sits in front of servers: HTTPS, caching, routing.
- Replicas, sharding, queues for slow work.

> **Example** At sale time, add API replicas behind a load balancer. Check that the shared database can handle the extra traffic.

## Browser and API security

HTTPS + HSTS · Content Security Policy (stops XSS) · CORS rules · secure cookies (`HttpOnly`, `Secure`, `SameSite`) · CSRF protection · OAuth2/OIDC login · rate limiting.

> **Example** Hiding the refund button helps avoid mistakes. The API still verifies the user's refund permission on every call.

## Page performance

Core Web Vitals (LCP, INP, CLS) · code splitting · lazy loading · optimized images · compression · HTTP/2–3.

> **Example** The browser downloads the product image first. Reviews can load later so the main page becomes useful sooner.
