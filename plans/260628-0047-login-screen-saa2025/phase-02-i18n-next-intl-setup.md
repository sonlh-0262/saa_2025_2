# Phase 2 — i18n Setup (next-intl, VN/EN catalogs, provider)

## Context Links
- Spec: `spec/login/technical-spec.md` (FR-003, BR-004 DefaultLocaleVN, US002), `spec/login/screens.md`
- Decisions: `clarifications.md` (full i18n now; `NEXT_LOCALE` cookie; VN default + EN)
- Next docs: route handlers, `cookies.md`, `proxy.md`

## Overview
- **Priority:** P1
- **Status:** completed
- **Feature:** F000
- **Depends on:** Phase 1
- Set up next-intl in App-Router/cookie mode (no locale URL segment), author VN/EN message catalogs
  for the login screen, and wire the provider in the root layout. Provide the locale-switch mechanism.

## Key Insights
- Decision is **cookie-based locale, NOT `[locale]` path segment** — simpler, matches `NEXT_LOCALE` cookie decision. Use next-intl "without i18n routing" setup (`getRequestConfig` reads the cookie).
- **Locale mapping gotcha:** UI type is `"VN"|"EN"`; next-intl/cookie use `"vi"|"en"`. Define a single mapping util here; Phase 5 consumes it.
- Strings are currently **hardcoded** in `login-hero.tsx` / `login-footer.tsx` / button label. Phase 2 only *authors catalogs + provider*; Phase 5 swaps the hardcoded strings for `useTranslations` calls (cross-track wiring lives in Phase 5).
- Switching locale must update the cookie then refresh so the server re-reads it (US002 AS: "trang reload").

## Requirements
**Functional**
- Locales: `vi` (default) + `en`. Missing cookie → `vi` (BR-004).
- Message catalogs cover every login string (title graphic is an image, not text; subtitle, tagline, button label, footer copyright, language option labels, inline error text).
- A server action or route to set `NEXT_LOCALE` and trigger refresh.

**Non-functional**
- Provider added once at root; no flash of wrong locale (server reads cookie before render).

## Architecture
```
i18n/
  request.ts        -> getRequestConfig: read NEXT_LOCALE cookie, fallback 'vi', load messages
  locale.ts         -> mapping: uiToBcp({VN->vi, EN->vi... }) + bcpToUi; SUPPORTED, DEFAULT
messages/
  vi.json           -> { login: { subtitle, tagline, button, footer, error, lang: {vi,en} } }
  en.json           -> same keys, EN copy
app/actions/set-locale.ts (or app/locale/route.ts) -> set cookie + revalidate/redirect
app/layout.tsx      -> wrap children in <NextIntlClientProvider> with messages+locale
next.config.ts      -> createNextIntlPlugin('./i18n/request.ts')
```
Data flow: cookie -> `getRequestConfig` -> messages -> provider -> components (Phase 5 reads via `useTranslations`).

## Related Code Files
**Create**
- `i18n/request.ts`
- `i18n/locale.ts` (mapping + constants)
- `messages/vi.json`, `messages/en.json`
- `app/actions/set-locale.ts` ("use server" action: set `NEXT_LOCALE`, refresh)

**Modify**
- `next.config.ts` (wrap with `createNextIntlPlugin`)
- `app/layout.tsx` (provider + `lang` from current locale; today hardcodes `lang="vi"`)

**Read for context**
- `app/(auth)/login/components/{login-hero,login-footer,login-header}.tsx` (string inventory)

## Implementation Steps
1. Install: `npm i next-intl`.
2. Read next-intl App-Router (no-routing) setup; confirm compatibility with Next 16 `proxy.ts` (next-intl middleware is optional — cookie mode can skip it; if used, it must be `proxy.ts`-compatible — see Phase 4 note).
3. Inventory all login strings from the three UI component files → keys.
4. Write `messages/vi.json` (copy current VN strings verbatim) + `messages/en.json` (EN translations).
5. `i18n/locale.ts` — `SUPPORTED=['vi','en']`, `DEFAULT='vi'`, `uiToBcp('VN')='vi'`, `bcpToUi('vi')='VN'`.
6. `i18n/request.ts` — `getRequestConfig`: `await cookies()`, read `NEXT_LOCALE`, fallback DEFAULT, import matching messages.
7. `app/actions/set-locale.ts` — server action: validate locale, `cookieStore.set('NEXT_LOCALE', ...)`, refresh.
8. Wrap `next.config.ts` with `createNextIntlPlugin('./i18n/request.ts')`.
9. Update `app/layout.tsx`: `const locale = await getLocale()`; set `<html lang={locale}>`; wrap children in `NextIntlClientProvider`.
10. Typecheck + `npm run build`.

## Todo List
- [x] Install next-intl
- [x] String inventory from UI components
- [x] `messages/vi.json` + `messages/en.json`
- [x] `i18n/locale.ts` mapping
- [x] `i18n/request.ts`
- [x] `app/actions/set-locale.ts`
- [x] `next.config.ts` plugin
- [x] `app/layout.tsx` provider + dynamic `lang`
- [x] build passes

## Success Criteria
- No cookie → page renders VN (BR-004).
- Setting cookie to `en` → server renders EN strings (verified manually + Phase 6 test).
- All catalog keys present in both files (no missing-key warnings).

## Risk Assessment
| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| next-intl version expects `middleware.ts`, Next 16 wants `proxy.ts` | High | Med | Prefer cookie-only mode (no next-intl middleware). If middleware needed, implement inside Phase 4 `proxy.ts` |
| VN copy drift between catalog and existing UI text | Med | Low | Copy strings verbatim from component files (step 3) |
| Locale flash on first paint | Low | Low | Server reads cookie in `getRequestConfig` before render |

## Security Considerations
- `set-locale` action validates input against `SUPPORTED` allow-list (reject arbitrary cookie values).

## Next Steps
- Phase 5 replaces hardcoded UI strings with `useTranslations` and wires the selector to `set-locale`.
