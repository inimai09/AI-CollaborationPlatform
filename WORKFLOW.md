# Welcome to DevCollab

Imagine it's your first week on the DevCollab team. This guide walks you through how the app works from the moment a user opens the browser to the moment their request hits PostgreSQL—and **why** we made each engineering choice.

---

## The Big Picture

DevCollab has two halves that talk to each other:

```
  Browser (http://localhost:5173)
       │
       ├──► React + Vite (frontend/)
       │        Renders the login page and weekly planner.
       │        Proxies /api/* and /oauth2/* to port 8080.
       │
       └──► Spring Boot (devcollab/ on port 8080)
                Handles login, registration, Google OAuth2, and JWTs.
                Saves users in PostgreSQL.
```

In development, Vite's proxy (`frontend/vite.config.js`) makes the frontend and backend look like they live on the same origin (`localhost:5173`), so we don't have to fight CORS issues while building locally.

---

## Story 1: A User Signs Up or Logs In with Email

1. **The UI (`frontend/src/components/AuthView.jsx`)**
   The user types their email and password and clicks **Sign in**.
   `AuthView` doesn't call `fetch` directly—it calls `authService.login()` in `frontend/src/services/authService.js`.
   *Why?* Keeping API calls in a service layer means UI components stay clean and easy to test.

2. **The Controller (`devcollab/.../controller/AuthController.java`)**
   The request lands on `POST /api/auth/login`.
   Spring validates the JSON against `LoginRequest` (`@Email`, `@NotBlank`). If anything is invalid, Spring automatically returns `400 Bad Request` before our business logic even runs.

3. **The Service (`devcollab/.../service/AuthService.java`)**
   - Looks up the user in PostgreSQL via `UserRepository.findByEmail(email)`.
   - Checks the password using `BCryptPasswordEncoder.matches(...)`. Passwords are never stored in plain text.
   - Asks `JwtUtil` to mint a signed JWT with **`user.getEmail()`** as the subject (`sub` claim).
   - Returns `{ username, email, token }` (`LoginResponse`).

4. **Back in the Browser**
   `authService.js` saves the token and user info in `localStorage`. `App.jsx` sees the user is authenticated and switches from `AuthView` to the **Weekly Planner**.

---

## Story 2: A User Clicks "Continue with Google"

Google login is a **browser redirect dance**, not a background `fetch` call:

```
  1. User clicks "Continue with Google"
        │
        ▼
  2. Browser goes to /oauth2/authorization/google (proxied to :8080)
        │
        ▼
  3. Spring Security redirects user to Google's consent screen
        │
        ▼
  4. User approves -> Google redirects to :8080/login/oauth2/code/google
        │
        ▼
  5. Spring Security exchanges the code for user info, then calls OAuth2SuccessHandler
        │
        ▼
  6. OAuth2SuccessHandler creates/finds the User, mints a JWT, and redirects to:
     http://localhost:5173/oauth2/callback#token=...&username=...&email=...
        │
        ▼
  7. AuthView reads the #token, saves it to localStorage, and opens the Weekly Planner
```

### Why did we build it this way?
- **Why `#token=` (URL fragment) instead of `?token=` (query parameter)?**
  A URL fragment (`#`) is never sent to servers in HTTP requests or `Referer` headers, and it stays out of server access logs.
- **How are Google users stored?**
  `OAuthService.processOAuthLogin` (marked `@Transactional`) saves a `User` with `password = null` and links it to an `OAuthAccount` (`provider = GOOGLE`, `providerUserId = sub`). If a local email/password account already exists with that email, it blocks duplicate creation.

---

## Story 3: Every Request After Login (The Security Guard)

Once logged in, every protected API request carries `Authorization: Bearer <token>`.

1. **`SecurityConfig.java`** sets the rules:
   - `/api/auth/register` and `/api/auth/login` are public.
   - Everything else requires authentication.
   - `JwtFilter` runs **before** Spring's default `UsernamePasswordAuthenticationFilter`.

2. **`JwtFilter.java`** (extends `OncePerRequestFilter`) inspects the `Authorization` header:
   - Calls `JwtUtil.extractEmail(token)` — this verifies the HMAC signature and checks that the token isn't expired.
   - Loads the `User` from `UserRepository.findByEmail(email)`.
   - Sets the authenticated user in `SecurityContextHolder`.
   - If the token is invalid or expired, it clears `SecurityContextHolder` and the request is rejected.

---

## Key Decisions (Interview Cheat Sheet)

| Question | Our Answer |
|---|---|
| **Why use `email` as the JWT subject instead of `UUID`?** | `JwtFilter` looks up users by `findByEmail`, and `OAuth2SuccessHandler` mints tokens with `user.getEmail()`. Using `email` everywhere makes local login and Google OAuth2 tokens 100% interchangeable. |
| **Why not disable CSRF globally or make sessions `STATELESS` globally?** | `oauth2Login()` needs an HTTP session to remember the OAuth2 `state` parameter across the redirect to Google. So we only ignore CSRF on `/api/**` (`.csrf(csrf -> csrf.ignoringRequestMatchers("/api/**"))`) and keep OAuth2 sessions intact. |
| **How does Spring Boot read `.env` locally?** | `spring.config.import=optional:file:.env[.properties]` in `application.properties`. Zero extra dependencies, and `optional:` means tests run fine without `.env`. |
| **Why is `OAuthStartupDiagnostics` using `Environment` instead of `@Value`?** | `@Value` crashes startup with `PlaceholderResolutionException` if a variable is missing. `Environment.getProperty(...)` safely logs `PRESENT` or `MISSING` without ever printing secret values. |

---

## Frontend Tour (`frontend/src/`)

- **`context/ThemeContext.jsx` + `index.css`**: Light/dark glassmorphism theme saved in `localStorage`, with a ~1.8s light-spreading sparkle transition on toggle.
- **`components/Sidebar.jsx`**: Collapsible left navigation (`Overview`, `Chat`, `Projects`, `Tasks`, `Settings`) + user profile menu.
- **`components/WeeklyCalendar.jsx` + `TaskModal.jsx`**: Full-width Monday–Sunday planner with configurable time slots, drag-and-drop, duration resizing, overlap lane stacking, and contrast-safe pastel/custom task cards.
- **`components/InviteModal.jsx` & `TeamChat.jsx`**: Frontend prototypes using isolated mock data (`data/mockWorkspace.js`) until the backend workspace, task, invitation, and chat APIs are built.
