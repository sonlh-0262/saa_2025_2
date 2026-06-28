<!--
Wave 5 also emits plans/<active-plan>/artifacts/_canonical-fcodes.json
(canonical fcode + slug + related-code source for validators and FS.1 fan-out)
AND pre-creates plans/<active-plan>/artifacts/features/{slug}/ folders with
.pending markers. See references/canonical-fcode-schema.md.
-->

# Feature List

**Project**: SAA 2025
**Generated**: 2026-06-28
**Analysis Scope**: app/, lib/, proxy.ts, i18n/

**Code Format**: All codes MUST follow `F###_NameSlug` format (e.g., F001_Auth, F002_UserProfile)
**Screen Code Format**: All screen codes MUST follow `SCR###_NameSlug` format (e.g., SCR001_LoginForm)
**User Story Code Format**: All US codes MUST follow `US###_NameSlug` format (e.g., US001_Login)
**Background Logic Code Format**: All BL codes MUST follow `BL###_NameSlug` format (e.g., BL001_ScheduledReport)
**Permission Code Format**: All PERM codes MUST follow `PERM###_NameSlug` format (e.g., PERM001_ViewReports)

**Feature Types**:
- `ui` - Feature has UI screens (SCR###)
- `background` - Feature only has background logic (BL###, no SCR###)
- `mixed` - Feature has both UI screens and background logic

## Feature Hierarchy

**Note**: Features are sorted by priority from highest to lowest (P0 → P1 → P2 → P3). Priority levels:
- **P0**: Core functionality, blocking issues, or essential features
- **P1**: High priority, significant features
- **P2**: Medium priority, standard features
- **P3**: Low priority, nice-to-have features

| Code | Name | Type | Language | Workspace | Priority |
|------|------|------|----------|-----------|----------|
| F001_Login | Login | mixed | TypeScript | app/(auth)/login, lib/auth, proxy.ts | P0 |

## Feature Details

### F001_Login: Login

**Type**: mixed
**Description**: Đăng nhập SAA 2025 bằng Google OAuth qua Supabase. Bao gồm màn hình đăng nhập, chuyển đổi ngôn ngữ VN/EN, OAuth callback handler, bảo vệ route qua proxy, và trang `/todo` placeholder sau đăng nhập.

**Workspace**: `app/(auth)/login/`, `app/auth/callback/`, `app/todo/`, `app/page.tsx`, `proxy.ts`, `lib/auth/`, `app/actions/set-locale.ts`, `i18n/`
**Languages**: TypeScript
**Components**: 5 (LoginPage, LoginHeader, LoginHero, LoginFooter, LoginKeyvisual)

**Related Screens**:
- SCR001_Login: Login Screen (`/login`)
- SCR002_Todo: Todo Placeholder (`/todo`)

**Related User Stories**:
- US001_ViewLoginScreen: View Login Screen
- US002_SwitchLanguage: Switch Language
- US003_LoginWithGoogle: Login With Google
- US004_ViewTodoPending: View Todo Placeholder
- US005_SessionRefresh: Session Refresh on Request

**Related APIs/Routes**:
- (GET) /login
- (GET) /auth/callback
- (GET) /todo
- (GET) /
- (Server Action) setLocale

**Related Data Models**:
- Không có model ứng dụng (no-local-models — auth delegated to Supabase)

**Related Background Logic**:
- BL001_ProxySessionRefresh: Proxy Session Refresh & Route Guard
- BL002_SetLocaleAction: Set Locale Server Action
- BL003_OAuthCallbackExchange: OAuth Callback Code Exchange
- BL004_SignInWithGoogle: Sign In With Google
- BL005_SignOut: Sign Out

**Related Permissions**:
- PERM001_ProtectedRouteGuard: Protected Route Guard
- PERM002_AuthedLoginRedirect: Authenticated User Login Redirect
- PERM003_LocaleAllowList: Locale Allow-List Gate
- PERM004_CallbackOpenRedirectGuard: OAuth Callback Open-Redirect Guard

---

## Summary

- **Total Features**: 1
- **Total Screens**: 2 (SCR001_Login, SCR002_Todo)
- **Total User Stories**: 5 (US001–US005)
- **Total Routes**: 5 (GET /login, GET /auth/callback, GET /todo, GET /, Server Action setLocale)
- **Total Data Models**: 0 (no application-owned models)
- **Total Background Logic**: 5 (BL001–BL005)
- **Total Permissions**: 4 (PERM001–PERM004)
- **Languages Detected**: TypeScript

## Cross-Reference Validation

- [x] All F### codes are unique
- [x] All F### codes are referenced in UserStories.md
- [x] All screen references are valid (SCR### or SCR###/REG### in ScreenList; bare-SCR refs and region refs both accepted)
- [x] All user story references are valid (US### in UserStories)
- [x] All route references are valid (ROUTE### in RouteList)
- [x] All data model references are valid (MODEL### in DataModel — marked no-local-models)
- [x] All behavior logic references are valid (BL### in BehaviorLogic)
- [x] All permission references are valid (PERM### in Permissions)
- [x] Every US has a parent feature (F###)
- [x] Every screen has a parent feature (F###)
- [x] Every route maps to a feature (F###)
- [x] Every data model maps to a feature (F###)
- [x] Every background logic maps to a feature (F###)
- [x] Every permission maps to a feature (F###)
