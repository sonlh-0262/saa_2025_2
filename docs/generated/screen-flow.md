# Screen Flow

**Project**: SAA 2025
**Generated**: 2026-06-28
**Analysis Scope**: proxy.ts, app/(auth)/login/page.tsx, app/auth/callback/route.ts, app/todo/page.tsx, app/page.tsx

**Code Format**: All SCR codes MUST follow `SCR###_NameSlug` format (e.g., SCR001_LoginForm, SCR002_Dashboard) | `SCR###/REG###` for region-scoped transitions

## Navigation Map

```mermaid
graph TD
    START[Người dùng mở app] -->|Unauthenticated| SCR001[SCR001_Login /login]
    START -->|Authenticated| SCR002[SCR002_Todo /todo]
    ROOT[/ root] -->|getUser = null| SCR001
    ROOT -->|getUser != null| SCR002
    SCR001 -->|Click Sign in with Google| OAUTH[Google OAuth → Supabase]
    OAUTH -->|Success: code exchange| CB[/auth/callback]
    CB -->|exchangeCodeForSession OK| SCR002
    CB -->|No code / error| SCR001_ERR[SCR001_Login ?error=oauth]
    SCR002 -->|signOut| SCR001
    PROXY_AUTH[proxy: authed on /login] -->|Redirect| SCR002
    PROXY_UNAUTH[proxy: unauthed on /todo] -->|Redirect| SCR001
```

## Feature Entry Points

{Populated by FS.1 researchers (feature-specs pass) AFTER feature-list.md exists. W2 ScreenFlow researcher leaves this section as the placeholder below — do NOT populate it during W2.}

{POPULATED_BY_W6}

### F001_Login

- **Entry screen**: SCR001_Login — `/login`
- **Owned screens**:
  - SCR001_Login — `/login` (atomic)
  - SCR002_Todo — `/todo` (atomic, placeholder)
- **Exit screens**: SCR002_Todo (on successful OAuth callback)

---

## Screen Access Paths

| From Screen | To Screen | Action/Trigger | Conditions | Region |
|-------------|-----------|----------------|------------|--------|
| (any URL) | SCR001_Login | `proxy.ts`: unauthenticated truy cập protected path | `!user && isProtectedPath` | |
| (any URL) | SCR002_Todo | `proxy.ts`: authenticated truy cập `/login` | `user && pathname == /login` | |
| ROOT `/` | SCR001_Login | `app/page.tsx`: `getUser()` null | `!user` | |
| ROOT `/` | SCR002_Todo | `app/page.tsx`: `getUser()` exists | `user != null` | |
| SCR001_Login | OAUTH flow | Click nút "Sign in with Google" | `loading == false` | |
| /auth/callback | SCR002_Todo | `exchangeCodeForSession` thành công | `!error` | |
| /auth/callback | SCR001_Login (`?error=oauth`) | `exchangeCodeForSession` thất bại / không có code | `error || !code` | |
| SCR002_Todo | SCR001_Login | `signOut()` server action | Người dùng đăng xuất | |

## Screen Transitions

### SCR001_Login (/login)

**Entry Points**:
- Direct URL access
- Redirect từ `proxy.ts` (unauthenticated + protected path)
- Redirect từ `app/page.tsx` (unauthenticated)
- Redirect từ `/auth/callback?error=oauth` (OAuth thất bại)
- Redirect từ `signOut()` (sau đăng xuất)

**Exit Points**:
- Đến Google OAuth consent screen: click "Sign in with Google" → `signInWithOAuth`
- (Không có back navigation — đây là entry point)

**Decision Points**:
- `?error=oauth` trong URL → hiển thị thông báo lỗi inline (`t("error")`)
- `loading == true` → nút đăng nhập bị disable
- `isLocaleSwitching == true` → locale switcher ở trạng thái busy

---

### SCR002_Todo (/todo)

**Entry Points**:
- Redirect từ `/auth/callback` sau OAuth thành công
- Redirect từ `proxy.ts` (authenticated + không phải `/login`)
- Direct URL access (nếu đã có session)

**Exit Points**:
- Đến SCR001_Login: `signOut()` (chức năng TBD — sign-out action tồn tại trong `lib/auth/sign-out.ts` nhưng chưa có UI trigger trên `/todo`)
- Đến SCR001_Login: null-guard redirect nếu `!user` (defensive)

**Decision Points**:
- `!user` → defensive redirect về `/login` (dự phòng khi proxy bị bypass)

---

## Region Transitions

N/A — cả hai screens đều là atomic, không có regions.

---

## Authentication Flow

```mermaid
graph LR
    Public[Public URL] -->|No Auth needed| SCR001[SCR001_Login]
    Public -->|Requires Auth| PROXY[proxy.ts guard]
    PROXY -->|No session| SCR001
    PROXY -->|Session valid| SCR002[SCR002_Todo]
    SCR001 -->|OAuth Success| CB[/auth/callback]
    CB -->|Session set| SCR002
    SCR002 -->|Sign Out| SCR001
```

| Screen | Authentication Required | Authorization Level |
|--------|------------------------|-------------------|
| SCR001_Login | Không | Public |
| SCR002_Todo | Có | Authenticated user (bất kỳ Google account) |
| /auth/callback | Không | Public (xử lý code exchange) |
| / (root) | Không | Public (auto-redirect) |

---

## Error Handling Flows

| Screen | Error | Handling | Scope |
|--------|-------|----------|-------|
| SCR001_Login | OAuth error (`signInWithOAuth` fails) | `setError(t("error"))` + `setLoading(false)` | screen |
| SCR001_Login | OAuth callback error (`?error=oauth`) | `initialError` state từ searchParams | screen |
| /auth/callback | `!code` (user cancelled / Supabase error) | Redirect `/login?error=oauth` | route |
| /auth/callback | `exchangeCodeForSession` error | Redirect `/login?error=oauth` | route |
| /auth/callback | Exception (try/catch) | Redirect `/login?error=oauth` | route |
| SCR002_Todo | `!user` (session null, proxy bypass) | Defensive redirect `/login` | screen |

**Source:** `app/(auth)/login/page.tsx:33-49`, `app/auth/callback/route.ts:27-41`

---

## Circular Dependencies Check

- [x] No circular dependencies detected
- [x] All screens have valid entry/exit points
- [x] All navigation paths terminate

---

## Guard Logic

### GUARD-001 — ProxySessionGuard trên tất cả matched paths
**trigger:** proxy.ts (Next.js 16 middleware-equivalent)
**source:** `proxy.ts:19-52`
**logic:**
```pseudo
getUser() → user
if pathname == "/login" && user:
    redirect /todo  (copy refreshed session cookies)
if isProtectedPath(pathname) && !user:
    redirect /login (copy refreshed session cookies)
else:
    pass through (response with refreshed cookies)
```
**failure path:** unauthenticated → `/login`; authenticated on login page → `/todo`

### GUARD-002 — CallbackOpenRedirectGuard trên /auth/callback
**trigger:** `GET /auth/callback` Route Handler
**source:** `app/auth/callback/route.ts:20-23`
**logic:**
```pseudo
nextParam = searchParams.get("next") ?? "/todo"
isSafeNext = nextParam.startsWith("/") && !nextParam.startsWith("//")
safeNext = isSafeNext ? nextParam : "/todo"
```
**failure path:** unsafe `next` param → silently defaults to `/todo`

---

## Deep-Link State Restoration

### SCR001_Login
**URL pattern:** `/login?error=oauth`
**State restored:**

| Param | Restores | Default if missing |
|-------|----------|--------------------|
| `error` | `initialError` state (thông báo lỗi OAuth inline) | `null` (không hiển thị lỗi) |

**Failure mode:** giá trị `error` khác `"oauth"` bị bỏ qua; chỉ `"oauth"` trigger thông báo lỗi.

**Source:** `app/(auth)/login/page.tsx:33-35`

---

## Unsaved-Changes Protection

N/A — no unsaved-changes guards detected. SCR001_Login không có form input (chỉ có OAuth button). SCR002_Todo là placeholder read-only.
