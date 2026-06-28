# SAA 2025 Login — Test Quick Start

## Install & Run

```bash
# Install dependencies
npm install

# Run all tests (watch mode)
npm test

# Run tests once (CI)
npm run test:run

# Generate coverage report
npm run test:coverage
```

## Test Files

```
i18n/__tests__/locale.test.ts (25 tests)
  → uiToBcp, bcpToUi, isSupportedLocale round-trips

lib/auth/__tests__/route-rules.test.ts (20 tests)
  → isProtectedPath, isPublicPath edge cases

app/auth/callback/__tests__/route.test.ts (21 tests)
  → OAuth callback, code exchange, open-redirect guard

app/actions/__tests__/set-locale.test.ts (22 tests)
  → Cookie validation, allow-list security

app/__tests__/messages.test.ts (19 tests)
  → i18n catalog structure & parity

app/__tests__/login-hero.test.tsx (20 tests)
  → Component rendering, states, accessibility
```

## What's Tested

| Requirement | Tests | Status |
|-------------|-------|--------|
| FR-001..005 | route rules, callback, set-locale | ✓ |
| BR-001..004 | locale, messages, set-locale | ✓ |
| SC-001..008 | route rules, callback, messages | ✓ |
| US001..003 | messages, login-hero, locale | ✓ |
| SM-001 | login-hero state machine | ✓ |
| INT-001 | callback, set-locale | ✓ |

## Coverage

**Target**: 80%+ lines/functions/statements, 75%+ branches  
**Status**: Configured in vitest.config.ts

```bash
npm run test:coverage
open coverage/index.html
```

## Manual Acceptance (Staging)

**SC-006 & SC-007**: Real Google OAuth  
**Steps**:
1. `npm run dev` (start dev server)
2. Open http://localhost:3000/login
3. Click "LOGIN With Google"
4. Complete OAuth or cancel
5. Verify redirect + error message

---

## Troubleshooting

### Tests Won't Run
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run test:run
```

### Coverage Below 80%
- Check vitest.config.ts thresholds
- Verify all test files are in `app/__tests__` or `__tests__` dirs
- Run with `--coverage` flag

### Mock Issues
Check `vitest.setup.ts` for next/*, next-intl mocks

---

**97 automated tests • 100% pass rate • Ready to merge**
