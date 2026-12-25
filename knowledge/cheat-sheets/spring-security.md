# Spring Security — Cheat Sheet

> **In one line:** a chain of filters that checks *who you are* (authentication) and *what you may do* (authorization) before a request reaches your controller.

## Authentication and the security filter chain

1. Request enters the **security filter chain**.
2. A filter reads the credentials (password, JWT, session cookie).
3. The authentication mechanism validates the credentials. For password login, a provider can use `UserDetailsService` and `PasswordEncoder`.
4. On success the user is stored in the **SecurityContext** for this request.
5. Authorization rules decide if the user may access the URL or method.

> **Example** For a password login, a provider verifies the password. Later requests can restore the authenticated identity from a session.

## SecurityFilterChain configuration

```java
@Bean
SecurityFilterChain api(HttpSecurity http) throws Exception {
  return http
    .authorizeHttpRequests(auth -> auth
      .requestMatchers("/auth/**").permitAll()
      .requestMatchers("/admin/**").hasRole("ADMIN")
      .anyRequest().authenticated())
    .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
    .build();
}
@Bean PasswordEncoder encoder() { return new BCryptPasswordEncoder(); }
```
- `WebSecurityConfigurerAdapter` is gone — define `SecurityFilterChain` beans.

> **Example** The example allows authenticated users to reach ordinary routes. Admin routes also require the ADMIN role. The resource server needs a trusted issuer and token validation configuration.

## Sessions and bearer tokens

- **Form login** — username/password, then a session cookie.
- **HTTP Basic** — credentials on every request (simple tools).
- **Bearer token** — the client sends an access token that the API validates. A JWT is one possible format.
- **OAuth2 / OIDC** — log in with Google, Keycloak, Okta…

> **Example** A browser app can send a session cookie automatically. A mobile client may attach a short-lived access token to an API request.

## URL and method authorization

- URL rules: `hasRole("ADMIN")`, `hasAuthority("order:read")`, `permitAll()`, `authenticated()`.
- Method rules: `@PreAuthorize("hasRole('ADMIN')")` (needs `@EnableMethodSecurity`).
- **Role vs authority** — a role is an authority starting with `ROLE_`.

> **Example** A support agent has permission to read orders. A service must still check whether the agent may see this customer's record.

## JWT validation

A typical signed JWT contains a header, claims and a signature. Its claims can be read by the holder. Keep private data out.

- Use a trusted library to validate the expected signing algorithm, signature, expiry, issuer and audience.
- Check the verified permissions against the requested action.

> **Example** A token issued for a reporting API is rejected by an orders API that checks its expected audience.

## OAuth 2.0 and OpenID Connect

- **OAuth2** — lets an app act for you (access tokens). **OIDC** — adds login (ID token with user info).
- **Authorization Code + PKCE** — for web and mobile apps.
- **Client Credentials** — service-to-service, no user.

> **Example** A calendar app uses OpenID Connect for sign-in and obtains a separate access token to call a calendar API.

## CSRF and CORS

- **CSRF** — another site tricks your browser into sending your cookie. Keep protection on for cookie-based apps.
- **CORS** — browser rule for calls from another domain; allow your frontend's origin in config.

> **Example** Allow the trusted frontend origin to read API responses. If the browser automatically includes session credentials, also validate CSRF protection on state changes.

## 401 vs 403

- **401 Unauthorized** — not logged in / bad token.
- **403 Forbidden** — logged in, but not allowed.

> **Example** A missing access token typically results in 401. A valid token without the required permission typically results in 403.

## Testing access rules

`@WithMockUser(roles = "ADMIN")`, MockMvc with `.with(jwt())` or `.with(csrf())`.

> **Example** An integration test should check an allowed request, a missing identity and a signed-in user without the required role.
