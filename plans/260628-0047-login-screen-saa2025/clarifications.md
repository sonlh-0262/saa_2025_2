# Clarifications — Login Screen (SAA 2025)

Screen: Login — https://momorph.ai/files/9ypp4enmFmdK3YAFJLIu6C/screens/GzbNeVGJHz
fileKey: 9ypp4enmFmdK3YAFJLIu6C · screenId: GzbNeVGJHz

## Session 2026-06-28

### Blocking — resolved via clarification
- Q: Which auth library/approach for Google OAuth? → A: Supabase Auth (Google OAuth via Supabase), using the @supabase/ssr pattern for Next.js App Router (supersedes the initial Auth.js v5 pick)
- Q: Next.js Supabase integration pattern? → A: @supabase/supabase-js + @supabase/ssr — cookie-based sessions, browser + server clients, middleware to refresh session; sign-in via supabase.auth.signInWithOAuth({provider:'google'})
- Q: Supabase project availability? → A: User has a Supabase project ready (URL + anon key); Google provider already configured in the Supabase dashboard. User will supply NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY into .env.local (never committed)
- Q: i18n scope for VN/EN language switcher? → A: Full i18n now (VN + EN) via next-intl, App Router, NEXT_LOCALE cookie; this screen's content translated into both locales; selector actually switches the UI
- Q: Session strategy & route-protection scope? → A: @supabase/ssr cookie sessions + middleware route protection (authenticated on /login → /todo; unauthenticated on /todo → /login) + a minimal placeholder /todo page as the redirect target

### Resolved directly from specs / test cases (authoritative — not re-asked)
- Q: Which Google accounts may log in? → A: All Google accounts are allowed (spec item 2.2.1: "tất cả tài khoản Google được phép")
- Q: Where does a successful login go? → A: Redirect to /todo (spec item 2.2.1)
- Q: Login failure / cancel message? → A: "Đăng nhập không thành công. Vui lòng thử lại." (spec item 2.2.1 validationNote)
- Q: Login button states? → A: hover shadow/elevation; disabled + loading indicator while authenticating (test cases c18649fa, 37eae882)
- Q: Default language? → A: VN, with Vietnam flag + "VN" label + down chevron; cookie NEXT_LOCALE (spec item 1.2, test cases 5f1cbabd, 98e20775)
- Q: Is the logo interactive? → A: No — static, non-interactive (spec item 1.1, test case b9805e65)
- Q: Footer behavior? → A: Static, non-interactive, fixed at bottom; text "Bản quyền thuộc về Sun* © 2025" (spec item 3, test case 33a1dacf)
- Q: Access control on the Login screen? → A: Unauthenticated users see Login; authenticated users are redirected to the main app page (/todo) (test cases f62b0c97, 45278c06)

### Defaulted (low-risk, recorded for transparency — raise if wrong)
- Q: Where is the login error message displayed? → A: Inline within the login area (below the Google button) — spec gives the text but not placement; inline chosen over a toast for simplicity. (Unresolved-if-objected)
- Q: Logo asset click behavior? → A: None (matches "logo not interactive"); spec 1.1 noted it as unclear, test case resolves to non-interactive

### Asset fetch (retried 2026-06-28 — confirmed unavailable)
- get_media_files → all 5 nodes return null (not uploaded to Figma cloud); get_figma_image → HTTP 500 (batch + single, scale 1 & 2). MoMorph/Figma server-side issue, not transient.
- CSS-built (no asset needed): key-visual colorful-waves background (gradients), Google icon (inline SVG), chevron-down (inline SVG).
- Manual export still required → place in public/login/: logo.png (Sun* Annual Awards 2025 logo), root-further-logo.png ("ROOT FURTHER" title graphic 451×200), flag-vn.png (24×24 VN flag), flag-en.png (24×24 EN/UK flag — added when the language selector was made locale-keyed per review). UI renders broken images for these until provided.

### Notes / dependencies
- /todo is created as a minimal authenticated placeholder this task; its full feature set is out of scope (separate screen/task).
- Google OAuth client id/secret are configured inside the Supabase dashboard (not in this repo's env); the app only needs the Supabase URL + anon key.
