# Architecture

## System Architecture

```mermaid
graph TB
    subgraph "Client (Browser)"
        A[LoginPage — React Client Component]
        B[LoginHeader / LoginHero / LoginFooter / LoginKeyvisual]
    end

    subgraph "Next.js 16 — proxy.ts (Middleware-equivalent)"
        C[proxy — Session Refresh + Route Guard]
    end

    subgraph "Next.js 16 — App Router"
        D[GET /login — app/auth/login/page.tsx]
        E[GET /auth/callback — app/auth/callback/route.ts]
        F[GET /todo — app/todo/page.tsx]
        G[GET / — app/page.tsx root redirect]
        H[Server Action: set-locale]
    end

    subgraph "Lib Layer"
        I[lib/auth/sign-in-google.ts — Browser client call]
        J[lib/auth/sign-out.ts — Server action]
        K[lib/supabase/client.ts — Browser Supabase client]
        L[lib/supabase/server.ts — Server Supabase client]
        M[lib/supabase/proxy.ts — Proxy Supabase client]
        N[lib/auth/route-rules.ts — PUBLIC_PATHS / PROTECTED_PREFIXES]
    end

    subgraph "External: Supabase"
        O[Supabase Auth — Google OAuth provider]
    end

    subgraph "i18n"
        P[i18n/locale.ts — BCP-47 ↔ UI locale mapping]
        Q[i18n/request.ts — next-intl getRequestConfig]
        R[messages/vi.json + messages/en.json]
        S[NEXT_LOCALE cookie]
    end

    A --> I
    A --> H
    I --> K
    K --> O
    O -->|code redirect| E
    E --> L
    L --> O
    C --> M
    M --> L
    C --> N
    D --> A
    D --> B
    F --> L
    G --> L
    Q --> S
    Q --> R
    H --> S
```

## Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Framework | Next.js (App Router) | 16 |
| UI | React | 19 |
| Language | TypeScript | latest |
| Styling | Tailwind CSS | v4 |
| Auth | Supabase Auth + `@supabase/ssr` | latest |
| i18n | next-intl | latest (App Router mode) |
| Database | Không có (no local DB) | — |
| Cache | Không có (no cache layer) | — |
| Queue | Không có (no queue) | — |

## Data Flow

### Luồng đăng nhập OAuth (Google)

```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant P as proxy.ts
    participant L as /login page
    participant CB as /auth/callback
    participant SB as Supabase Auth
    participant G as Google OAuth

    U->>P: GET /login
    P->>P: getUser() → no session
    P->>L: pass through
    L->>U: Render LoginPage
    U->>L: Click "Sign in with Google"
    L->>SB: signInWithOAuth({ provider: google, redirectTo: /auth/callback })
    SB->>G: Redirect to Google consent
    G->>SB: Authorization code
    SB->>CB: Redirect /auth/callback?code=...
    CB->>SB: exchangeCodeForSession(code)
    SB->>CB: Session tokens
    CB->>U: Redirect /todo (Set-Cookie: supabase session)
    U->>P: GET /todo
    P->>P: getUser() → valid session
    P->>U: pass through → /todo rendered
```

### Luồng chuyển ngôn ngữ

```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant LP as LoginPage (Client Component)
    participant SA as setLocale (Server Action)
    participant C as NEXT_LOCALE Cookie

    U->>LP: Click locale switcher (VN ↔ EN)
    LP->>LP: uiToBcp(uiLocale) → "vi" | "en"
    LP->>SA: startTransition(() => setLocale(bcp))
    SA->>SA: isSupportedLocale() check
    SA->>C: Set NEXT_LOCALE cookie (1 year)
    SA->>SA: revalidatePath("/login")
    SA->>U: Page re-rendered with new locale
```

### Luồng proxy (mỗi request)

```mermaid
sequenceDiagram
    participant R as Incoming Request
    participant P as proxy.ts
    participant SB as Supabase (server-side)

    R->>P: Any matched path
    P->>SB: createProxyClient(request)
    SB->>P: supabase client + response (Set-Cookie refresh)
    P->>SB: getUser()
    SB->>P: user | null
    alt user + pathname == /login
        P->>R: Redirect /todo (copy session cookies)
    else !user + isProtectedPath
        P->>R: Redirect /login (copy session cookies)
    else
        P->>R: Pass through with refreshed cookies
    end
```
