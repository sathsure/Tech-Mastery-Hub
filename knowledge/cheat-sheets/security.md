# Web Security (OWASP) — Cheat Sheet

> **In one line:** never trust input from outside; know the common attacks and the standard fix for each.

## Authentication and authorization

- **Authentication** — who are you?
- **Authorization** — what are you allowed to do?
- Deny by default; always check on the server; check the user owns the record they ask for.

> **Example** A signed-in employee may view their own payslip. Reading a colleague's payslip requires a separate permission check on the server.

## Parameterized SQL queries

```java
PreparedStatement ps = conn.prepareStatement("SELECT * FROM users WHERE email = ?");
ps.setString(1, email);
```

> **Example** An address such as `o'brien@example.org` contains an apostrophe. Binding the value keeps it separate from the SQL syntax.

## Cross-site scripting (XSS)

- An attacker's script runs in another user's browser (steals sessions, acts as them).
- Types: **stored** (saved in the DB), **reflected** (in the URL), **DOM-based** (front-end code inserts it).
- *Fix:* escape output (frameworks do it by default), avoid `innerHTML`, sanitize HTML, add a **Content Security Policy**.

> **Example** A profile name should render as text. Assign it with `textContent` when the UI expects plain text.

## Cross-site request forgery (CSRF)

- Another site makes your browser send a request with your cookies.
- *Fix:* `SameSite` cookies, CSRF tokens. Check all credentials that browsers send automatically.

> **Example** An address change submitted through a signed-in form includes a CSRF token. The server validates that token before saving the change.

## Passwords and sessions

- Store passwords with **bcrypt** or **Argon2** (slow and salted). Never plain text, MD5 or SHA-1.
- MFA, rate limits, the same error for wrong user or password, safe password-reset links (one-time, expiring).
- Sessions: new session id after login, `HttpOnly` + `Secure` + `SameSite` cookies.
- JWT: validate the signature, issuer, audience and expiry, keep tokens short-lived, no secrets inside.

> **Example** After a successful sign-in, issue a fresh session identifier. On logout, invalidate the server session.

## Browser security headers

- `Content-Security-Policy` — which scripts may run (an additional defense against XSS).
- `Strict-Transport-Security` — always use HTTPS.
- `X-Content-Type-Options: nosniff` — don't guess file types.
- `X-Frame-Options` / `frame-ancestors` — stop clickjacking.

> **Example** A billing page uses a restrictive `frame-ancestors` policy to limit which sites can embed it.

## Protecting secrets and data

- Keep secrets in a vault or secrets manager, never in code or Git.
- Encrypt **in transit** (TLS) and **at rest**.
- **Encoding** (Base64) — anyone can reverse it. **Encryption** — needs a key. **Hashing** — one-way.

> **Example** A service retrieves its database credential from a managed secret store. Rotating it should not require editing the source code.

## Security checks in delivery pipelines

**SAST** (scan code) · **DAST** (scan the running app, e.g. OWASP ZAP) · **SCA** (scan dependencies) · secret scanning · container scanning · threat modelling (STRIDE).

> **Example** A dependency check flags an affected library. Review the affected use, apply an approved fix and rerun the tests before release.
