# DevCollab — Architecture & Engineering Workflow

This document explains the end-to-end architecture of **DevCollab**, how every backend and frontend file connects, and the reasoning behind key design and security decisions.

---

## 1. High-Level System Architecture

DevCollab is split into two applications that communicate over HTTP/JSON:

| Layer | Location | Port | Responsibility |
|---|---|---|---|
| **Backend** | `devcollab/` | `8080` | Spring Boot 4.2.0 (Java 21), PostgreSQL, Spring Security, JWT (`jjwt` 0.13.0), OAuth2 Client |
| **Frontend** | `frontend/` | `5173` | React + Vite SPA, glassmorphic UI, Weekly Collaboration Planner, theme engine |

During local development, `frontend/vite.config.js` proxies `/api/**` and `/oauth2/**` from `http://localhost:5173` to `http://localhost:8080`, so the browser treats both as same-origin and avoids CORS configuration complexity in development.

---

## 2. Backend File Connections & Responsibilities

### Entry & Configuration
- `devcollab/src/main/java/com/devcollab/demo/DemoApplication.java`: Spring Boot entry point.
- `devcollab/src/main/resources/application.properties`:
  - `spring.config.import=optional:file:.env[.properties]`: Natively loads `devcollab/.env` when running locally without extra third-party dotenv libraries. `optional:` ensures tests and CI environments without a `.env` file still start cleanly.
  - Reads `DB_PASSWORD`, `JWT_SECRET`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` from environment variables / `.env`.
- `devcollab/src/main/java/com/devcollab/demo/config/OAuthStartupDiagnostics.java`:
  - Implements `ApplicationRunner` and uses `Environment.getProperty(...)` to log whether OAuth2 credentials are `PRESENT` or `MISSING` at startup without exposing secret values or throwing `PlaceholderResolutionException`.

### Data Model & Persistence
- `entity/User.java`: Maps to `users` table (`UUID` primary key, unique `username`, unique `email`, nullable `password` so OAuth2-only users don't require a local password).
- `entity/OAuthAccount.java` & `entity/OAuthProvider.java`: Links external provider accounts (`GOOGLE`, `GITHUB`) to a `User` via `(provider, providerUserId)`.
- `repository/UserRepository.java` & `repository/OAuthAccountRepository.java`: Spring Data JPA interfaces for lookups (`findByEmail`, `existsByEmail`, `existsByUsername`, `findByProviderAndProviderUserId`).

### Security & JWT Layer
- `config/SecurityConfig.java`:
  - Defines `BCryptPasswordEncoder` as the `PasswordEncoder` bean.
  - Configures `SecurityFilterChain`:
    - **CSRF**: `.csrf(csrf -> csrf.ignoringRequestMatchers("/api/**"))` — disables CSRF only for stateless `/api/**` endpoints while preserving CSRF and HTTP session state for browser-based OAuth2 login flows.
    - **Authorization**: Permits `/api/auth/register` and `/api/auth/login`; requires authentication for all other routes.
    - **OAuth2**: Registers `OAuth2SuccessHandler` on `.oauth2Login(...)`.
    - **Filter Ordering**: Inserts `JwtFilter` before `UsernamePasswordAuthenticationFilter`.
- `service/JwtUtil.java`:
  - Signs HMAC-SHA tokens using `jwt.secret` (Base64-decoded) and `jwt.expiration-ms`.
  - Sets `email` as the JWT `subject` (`sub` claim) and validates signature + expiration via `Jwts.parser().verifyWith(key).build().parseSignedClaims(token)`.
- `service/JwtFilter.java`:
  - Extends `OncePerRequestFilter` (runs once per request).
  - Reads `Authorization: Bearer <token>`, extracts `email` via `JwtUtil`, loads `User` from `UserRepository.findByEmail(email)`, validates the token, and populates `SecurityContextHolder` with `ROLE_USER`.
  - On `JwtException` or `IllegalArgumentException`, clears `SecurityContextHolder` and lets Spring Security reject the request.

### Authentication & OAuth2 Services/Controllers
- `controller/AuthController.java`: Exposes `POST /api/auth/register` (`201 Created`) and `POST /api/auth/login` (`200 OK` with `LoginResponse`) using `@Valid` DTOs (`RegisterRequest`, `LoginRequest`, `LoginResponse`).
- `service/AuthService.java`:
  - `registerUser`: Checks `existsByUsername` and `existsByEmail`, hashes password with `BCryptPasswordEncoder`, saves `User`.
  - `loginUser`: Loads `User` by email, verifies password with `passwordEncoder.matches(...)`, generates JWT with `user.getEmail()` as the subject, returns `LoginResponse(username, email, token)`.
- `service/OAuthService.java`:
  - `@Transactional` `processOAuthLogin(...)`: Reuses existing `OAuthAccount` if found; blocks duplicate email if a local account already exists; otherwise creates `User` (`password = null`) + `OAuthAccount`.
- `config/OAuth2SuccessHandler.java`:
  - Extracts provider attributes (`sub`/`email`/`name` for Google; `id`/`email`/`login` for GitHub), calls `OAuthService.processOAuthLogin(...)`, generates a JWT with `user.getEmail()`, and redirects the browser to:
    `${app.frontend-url:http://localhost:5173}/oauth2/callback#token=<jwt>&username=<username>&email=<email>`

---

## 3. End-to-End Authentication Flows

### A. Email & Password Login
1. User submits `AuthView.jsx` → `authService.login({ email, password })` sends `POST /api/auth/login`.
2. Vite proxies `/api/auth/login` → `http://localhost:8080/api/auth/login`.
3. `AuthController` validates `LoginRequest` → `AuthService.loginUser` verifies BCrypt hash → `JwtUtil.generateToken(user.getEmail())`.
4. Backend returns `{ username, email, token }`.
5. `authService.js` stores `devcollab_token` and `devcollab_user` in `localStorage`, and `App.jsx` transitions to the Weekly Planner.

### B. Google OAuth2 Login
1. User clicks **Continue with Google** in `AuthView.jsx` → browser navigates to `/oauth2/authorization/google`.
2. Vite proxies `/oauth2/authorization/google` → Spring Security on `:8080`.
3. Spring Security redirects to Google's OAuth2 consent screen with `redirect_uri=http://localhost:8080/login/oauth2/code/google`.
4. Google redirects back to `:8080/login/oauth2/code/google` with an authorization code.
5. Spring Security exchanges the code for user info and invokes `OAuth2SuccessHandler`.
6. `OAuth2SuccessHandler` creates/loads the `User` via `OAuthService`, mints a JWT, and redirects to `http://localhost:5173/oauth2/callback#token=...&username=...&email=...`.
7. `AuthView.jsx` reads `window.location.hash`, calls `storeOAuthAuth(...)`, cleans the URL with `window.history.replaceState`, and enters the Weekly Planner.

---

## 4. Key Architectural & Interview Decisions

1. **Why `email` as the JWT `subject`?**
   - Both `JwtFilter` (`userRepository.findByEmail(email)`) and `OAuth2SuccessHandler` (`jwtUtil.generateToken(user.getEmail())`) use `email` as the canonical identity. Using `user.getId().toString()` in `AuthService` caused a mismatch where login tokens failed `JwtFilter` lookup; aligning on `email` makes local and OAuth2 JWTs interchangeable.
2. **Why `csrf.ignoringRequestMatchers("/api/**")` instead of disabling CSRF globally or using `STATELESS` globally?**
   - `oauth2Login()` relies on an HTTP session to store the `OAuth2AuthorizationRequest` state across the redirect to Google/GitHub. Disabling sessions globally breaks OAuth2 state validation. Scoping CSRF ignore to `/api/**` keeps stateless REST endpoints ergonomic while protecting browser/OAuth2 flows.
3. **Why pass the OAuth2 JWT in the URL fragment (`#token=...`) instead of query params (`?token=...`)?**
   - URL fragments are never sent to servers in HTTP requests or `Referer` headers and stay out of server access logs.
4. **Why `spring.config.import=optional:file:.env[.properties]`?**
   - Uses Spring Boot's built-in config loader with zero extra dependencies, while `optional:` ensures unit/slice tests run without requiring a `.env` file.

---

## 5. Frontend Structure (`frontend/src/`)

- `context/ThemeContext.jsx` + `index.css`: Light/dark glassmorphism theme persisted in `localStorage` with a ~1.8s non-blocking light-spreading sparkle transition.
- `services/authService.js`: Isolated API layer for `/api/auth/login`, `/api/auth/register`, and OAuth2 token storage.
- `components/AuthView.jsx`: Glassmorphic login/registration card over the rotated landscape background (`assets/auth-bg.jpg`), with Google OAuth2 and email/password flows.
- `components/Sidebar.jsx`: Collapsible left navigation (`Overview`, `Chat`, `Projects`, `Tasks`, `Settings`) + user profile/sign-out menu.
- `components/WeeklyCalendar.jsx` + `components/TaskModal.jsx` + `utils/colorContrast.js`: Full-width Monday–Sunday weekly planner with configurable time slots, drag-and-drop task movement, duration resizing, overlap lane stacking, and contrast-safe pastel/custom task cards.
- `components/InviteModal.jsx` & `components/TeamChat.jsx` + `data/mockWorkspace.js`: Clearly marked frontend prototypes awaiting backend workspace, task, invitation, and chat APIs.

---

## 6. Testing Strategy

- `AuthServiceTest.java`: Pure unit tests (JUnit 5 + Mockito) mocking `UserRepository`, `PasswordEncoder`, and `JwtUtil`.
- `AuthControllerTest.java`: `@WebMvcTest` slice tests verifying HTTP status codes, `@Valid` DTO validation (`400`), and service delegation.
- `JwtUtilTest.java`: Verifies token generation, email extraction, tampered signature rejection, and expired token rejection.
- `SecurityJwtTest.java`: `@WebMvcTest` with real `SecurityConfig`, `JwtFilter`, and `JwtUtil` verifying public vs protected routes and valid/invalid/expired JWT handling.
