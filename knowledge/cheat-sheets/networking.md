# Networking & HTTP — Cheat Sheet

> **In one line:** how data travels between computers (IP, TCP, DNS) and how the web talks on top of it (HTTP, HTTPS).

## How requests cross a network

- **Application** — HTTP, DNS, SMTP, SSH (what apps speak).
- **Transport** — TCP, UDP (how data is delivered).
- **Network** — IP, routers (how data finds the way).
- **Link / Physical** — Ethernet, Wi-Fi, cables, MAC addresses.
- The **OSI model** splits these into 7 layers: Physical, Data link, Network, Transport, Session, Presentation, Application.

> **Example** When opening a shop page, HTTP describes the request. Transport delivers bytes or messages. IP handles addressing between networks.

## TCP vs UDP

| | TCP | UDP |
|---|---|---|
| Connection | yes (handshake first) | no |
| Reliable, in order | yes | no |
| Speed | slower | faster |
| Used for | web, email, databases | video calls, games, DNS |
- **3-way handshake** — `SYN` → `SYN-ACK` → `ACK`.

> **Example** A file transfer needs reliable, ordered data. A live voice call may favor timeliness and skip a packet that arrives too late.

## IP addresses & ports

- **IPv4** `192.168.1.10`; **IPv6** is much longer.
- **Private IPs** (`10.x`, `192.168.x`) stay inside a network; **NAT** lets them share one public IP.
- **DHCP** — gives devices an IP automatically.
- **Port** — which program on the machine: 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 3306 MySQL, 5432 Postgres, 6379 Redis.

> **Example** Two apps can both run on localhost if one listens on port 8080 and the other on 4200.

## DNS lookup and caching

Turns `example.com` into an IP. Order: browser cache → OS → resolver → root → `.com` server → the domain's own server.
- Records: **A** (IPv4), **AAAA** (IPv6), **CNAME** (alias), **MX** (email), **TXT** (verification).
- **TTL** — how long the answer may be cached.

> **Example** The browser needs an address for a store's domain. After an address change, cached answers may persist until their TTL expires.

## HTTP requests and versions

- A request has a method, path, headers and maybe a body. A response has a status code, headers and a body.
- **Stateless** — each request stands alone; cookies add memory.
- **HTTP/1.1** — typically one active request per connection.
- **HTTP/2** — many requests at once over one connection.
- **HTTP/3** — runs over **QUIC** (UDP): independent streams limit blocking from lost packets.

> **Example** The browser requests a product and its images. HTTP/2 can carry several active streams over a single connection.

## HTTPS and TLS

- Encrypts traffic and proves the server is real (via a **certificate** signed by a trusted authority).
- **Handshake** — agree on encryption using public/private keys, then switch to a fast shared key.
- **mTLS** — both sides show certificates (service to service).

> **Example** The browser verifies the site's certificate during connection setup. TLS then protects the login request while it travels.

## Cookies and cross-origin requests

- Cookie flags: `HttpOnly` (JavaScript can't read it), `Secure` (HTTPS only), `SameSite` (limits cross-site sending).
- **Same origin** = same scheme + host + port.
- **CORS** — the server says which other origins may call it. Some requests send a **preflight** `OPTIONS` first.

> **Example** An app on one origin calls an API on another. The API's CORS policy determines whether browser code can read the response.

## Polling, server-sent events and WebSockets

- **Polling** — ask every few seconds.
- **Long polling** — the server holds the request until there's news.
- **SSE** — server pushes to the client over HTTP.
- **WebSocket** — open two-way connection.

> **Example** A live score page only needs updates from the server. Customer support chat needs messages in both directions.

## Troubleshooting connections

`ping` · `traceroute` · `dig` / `nslookup` · `curl -v` · `ss` / `netstat` · Wireshark · browser DevTools Network tab.

> **Example** If an API never receives a request, check name resolution and connectivity first. A returned HTTP 404 points toward a routing or resource issue.
