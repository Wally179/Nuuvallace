# 🎮 Nuuvallace — Digital Game Store

A production-quality game store web application built to showcase strong front-end engineering fundamentals. Inspired by platforms like Nuuvem, this project demonstrates clean architecture, excellent UX, performance awareness, accessibility, and real-world engineering decisions.

> **This is a portfolio project** — not a tutorial follow-along. Every technical decision is intentional and documented.

![Nuuvallace Screenshot](https://picsum.photos/seed/nuuvallace-hero/1200/600)

---

## 🚀 Quick Start

```bash
# Clone the repository
git clone <repo-url>
cd nuuvallace

# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Type check
npx tsc --noEmit

# Build for production
npm run build
```

---

## 🧱 Tech Stack & Rationale

| Technology | Why |
|---|---|
| **React 19** | Industry standard library. Demonstrates mastery of hooks, memo, Suspense, lazy loading — not framework lock-in |
| **Vite 8** | Lightning-fast dev server with native ESM. Zero-config for most cases. Tree-shaking and code splitting built-in |
| **TypeScript 6** | Type safety as documentation. Catches entire classes of bugs at compile time. Self-documenting interfaces |
| **TailwindCSS v4** | Zero-runtime CSS. New `@import "tailwindcss"` syntax with Vite plugin. Purges unused styles automatically |
| **Zustand 5** | ~1kb state management. No providers, no boilerplate. Selector-based re-render control. Persist middleware for localStorage |
| **React Router 7** | Client-side routing with lazy route loading. URL-synced state for shareable filtered views |
| **Vitest + RTL** | Vitest shares Vite's transform pipeline (fast). React Testing Library encourages accessible queries |
| **Lucide React** | Tree-shakeable SVG icons. ~0.5kb per icon vs full icon font. No unused icons in bundle |
| **clsx** | ~228 bytes for conditional className composition. Avoids heavier tailwind-merge (~3kb) since we control all class compositions |

### What I deliberately avoided

| ❌ Not Used | Why |
|---|---|
| Material UI / Chakra | Heavy UI libraries hide fundamentals. Every component here is hand-built |
| Axios | Native `fetch` is sufficient. No need for a 13kb wrapper |
| Redux | Overkill for this scope. Zustand provides the same patterns at ~1kb |
| CSS-in-JS (styled-components) | Runtime CSS generation hurts performance. TailwindCSS is zero-runtime |
| React Query / SWR | Great libraries, but for a mock API they add complexity without value. The data layer demonstrates the same patterns manually |

---

## 🏗️ Architecture

### Feature-Based Structure

```
src/
├── api/                    # Data fetching layer (swappable)
│   └── gameApi.ts          # Mock API with simulated delays
├── data/                   # Mock data (30 realistic games)
│   └── games.ts
├── features/               # Feature modules (colocation principle)
│   ├── catalog/            # Game browsing & filtering
│   │   ├── components/     # GameCard, FilterPanel, SortDropdown
│   │   ├── __tests__/      # Integration tests
│   │   └── CatalogPage.tsx
│   ├── game-details/       # Individual game pages
│   │   └── GameDetailsPage.tsx
│   ├── cart/               # Shopping cart (Zustand + localStorage)
│   │   ├── store.ts
│   │   └── CartPage.tsx
│   └── wishlist/           # Wishlist (Zustand + localStorage)
│       ├── store.ts
│       └── WishlistPage.tsx
├── shared/                 # Cross-cutting concerns
│   ├── components/         # Layout, Skeleton, LazyImage, ErrorState, EmptyState
│   ├── hooks/              # useDebounce, useIntersectionObserver
│   ├── i18n/               # EN/PT internationalization system
│   ├── theme/              # Dark/Light mode toggle
│   ├── types/              # TypeScript interfaces
│   └── utils/              # cn, formatPrice, etc.
└── App.tsx                 # Router + Providers
```

### Why Feature-Based?

- **Colocation**: Components, hooks, stores, and tests for a feature live together
- **Scalability**: Adding a feature doesn't pollute other folders
- **Clear ownership**: Easy to understand what belongs where
- **Deletability**: A feature can be removed without cascading changes

### Separation of Concerns

```
UI Layer          → React components (presentation)
Logic Layer       → Custom hooks (useDebounce, useIntersectionObserver)
State Layer       → Zustand stores (cart, wishlist)
Data Layer        → API functions (getGames, getGameBySlug)
Type Layer        → TypeScript interfaces (Game, FilterState)
```

---

## ⚡ Performance Considerations

### Code Splitting
Every route is lazily loaded with `React.lazy()`:
```tsx
const CatalogPage = lazy(() => import('@/features/catalog/CatalogPage'))
```
This means the game details page bundle only loads when a user navigates to it.

### Manual Chunk Strategy
```ts
// vite.config.ts
manualChunks: {
  vendor: ['react', 'react-dom'],      // ~40kb — rarely changes
  router: ['react-router'],             // ~15kb — separate cache
  state: ['zustand'],                   // ~1kb — separate cache
}
```

### Image Optimization
- **IntersectionObserver**: Images only load when entering the viewport (100px rootMargin for preloading)
- **Native attributes**: `loading="lazy"` and `decoding="async"` for browser-level optimization
- **Skeleton placeholders**: No layout shift (CLS = 0) during image loading
- **Error fallback**: Broken images show a placeholder icon instead of broken img tag

### Rendering Optimization
- **`React.memo()`** on `GameCard` — prevents re-renders when sibling cards change
- **Zustand selectors** — `useCartStore(s => s.items.length)` only re-renders when count changes, not when items array reference changes
- **`useCallback`** on event handlers in CatalogPage to prevent child re-renders
- **Debounced search** — 300ms delay prevents API calls on every keystroke

### CSS Performance
- TailwindCSS v4 automatically purges unused classes at build time
- Zero runtime CSS — no JavaScript-generated styles
- No CSS-in-JS runtime overhead

---

## ♿ Accessibility Decisions

| Feature | Implementation |
|---|---|
| **Skip to content** | `<a href="#main-content" class="skip-to-content">` — visible on focus for keyboard users |
| **Semantic HTML** | `<main>`, `<nav>`, `<article>`, `<section>`, `<header>`, `<footer>` — proper landmark hierarchy |
| **ARIA attributes** | `aria-label` on search, `aria-live="polite"` on results count, `role="alert"` on errors, `role="tablist"` on system requirements |
| **Keyboard navigation** | `Ctrl+K` to focus search, `Escape` to close drawers, focus traps in modals |
| **Screen readers** | Alt text on all images, descriptive aria-labels, `sr-only` text on skeletons |
| **Focus indicators** | Custom `focus-visible` outline using brand color for all interactive elements |
| **Reduced motion** | `prefers-reduced-motion` media query disables all animations |
| **Color contrast** | All text meets WCAG AA contrast requirements against dark background |

---

## 🌍 Internationalization

The app supports **English** and **Portuguese** with a custom i18n system:

- **Flat key-value structure** — O(1) lookups, no deep object traversal
- **Parameterized strings** — `'Showing {count} of {total} games'`
- **Auto-detection** — Uses `navigator.language` for initial locale
- **Persistence** — Saves preference to `localStorage`
- **No heavy library** — Custom context-based solution (~200 lines vs react-i18next at 30kb)

### Why not react-i18next?

For 2 locales and ~100 keys, a 30kb library is unnecessary. The custom solution demonstrates understanding of the i18n pattern without adding bundle weight. For a production app scaling to 10+ locales, react-i18next would be the right choice.

---

## 🤖 AI Usage in Development

This project was developed with AI assistance (Claude/Anthropic). Here's how AI was used and the engineering decisions that informed its use:

### Code Generation
- **Initial scaffolding**: AI generated the project structure, but every file was reviewed and refined for consistency
- **Mock data**: AI generated 30 realistic game entries, saving hours of manual data entry
- **i18n translations**: AI generated Portuguese translations, which were reviewed for accuracy

### Architecture Decisions
- **Feature-based structure**: AI proposed this over page-based, and I agreed because it better reflects domain boundaries
- **Zustand over Context**: AI recommended Zustand for cart/wishlist due to built-in persist middleware and selector optimization. This was validated by comparing bundle sizes

### Performance Improvements
- **IntersectionObserver hook**: AI suggested using `triggerOnce` to disconnect observers after first intersection, reducing memory usage
- **Manual chunks in Vite config**: AI suggested splitting vendor/router/state into separate chunks for better caching

### Refactoring
- **Filter panel**: Initially had duplicate rendering. AI identified the issue and refactored to a single component handling both mobile/desktop views

### What AI did NOT do
- **Final design decisions**: Color palette, typography, spacing — these were human decisions informed by gaming platform aesthetics
- **Testing strategy**: Which components to test and what assertions matter — these require human judgment about what's important
- **Performance trade-offs**: Decisions like "skip tailwind-merge to save 3kb" require understanding the project's specific constraints

---

## 🧪 Testing

```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
```

### Test Coverage

| Test File | Covers | Tests |
|---|---|---|
| `GameCard.test.tsx` | Component rendering, pricing, discounts, accessibility, links, platform icons | 10 tests |
| `CatalogPage.test.tsx` | Loading states, search, sorting, URL param sync, game listing | 7 tests |

### Testing Philosophy
- **Test behavior, not implementation** — We test what the user sees, not internal state
- **Accessible queries** — `getByRole`, `getByText`, `getByLabelText` — if the test can't find an element, the screen reader can't either
- **Real user interactions** — `userEvent` over `fireEvent` for realistic browser event simulation

---

## 🎨 UX Highlights

- **Skeleton loading**: Every loading state shows skeleton placeholders matching the final layout (zero layout shift)
- **Error states**: Retry button with clear error messaging
- **Empty states**: Contextual empty state with action button to clear filters
- **Hover animations**: Subtle card lift effect + shadow on game cards
- **Glassmorphism header**: Blurred, semi-transparent header with backdrop-filter
- **Active filter indicators**: Badge shows count of active filters
- **URL-synced filters**: Filters persist in the URL — shareable and bookmarkable
- **Cart/Wishlist badges**: Real-time badge updates with animation
- **Responsive design**: From 360px mobile to 1440px desktop — grid adapts from 1 to 3 columns

---

## 📦 Bundle Analysis

The production build produces optimally chunked output:

- **vendor.js** — React + ReactDOM (~40kb gzipped) — cached indefinitely
- **router.js** — React Router (~15kb gzipped) — separate cache
- **state.js** — Zustand (~1kb gzipped) — separate cache
- **index.js** — App shell + shared components
- **CatalogPage.js** — Lazy loaded on home route
- **GameDetailsPage.js** — Lazy loaded on game detail route
- **CartPage.js** — Lazy loaded on cart route
- **WishlistPage.js** — Lazy loaded on wishlist route

---

## 📋 Features

- ✅ Game catalog with responsive grid layout
- ✅ Game detail pages with screenshots, system requirements, metadata
- ✅ Search with 300ms debounce
- ✅ Filtering by genre, platform, price range, on-sale status
- ✅ Sorting by relevance, price, rating, name, release date
- ✅ URL-synced filters for shareable views
- ✅ Shopping cart with localStorage persistence
- ✅ Wishlist with localStorage persistence
- ✅ Dark/Light theme toggle
- ✅ English/Portuguese i18n
- ✅ Skeleton loading states
- ✅ Lazy-loaded images with IntersectionObserver
- ✅ Code splitting for all routes
- ✅ Error states with retry
- ✅ Empty states with clear filter action
- ✅ Keyboard shortcuts (Ctrl+K for search)
- ✅ Accessibility (semantic HTML, ARIA, keyboard nav, skip-to-content)
- ✅ Reduced motion support
- ✅ Responsive from 360px to 1440px+

---

## 🛠️ Development

```bash
npm run dev           # Start dev server (Vite)
npm run build         # Production build
npm run preview       # Preview production build
npm run lint          # ESLint
npm test              # Run tests
```

---

## 📄 License

MIT

---

Built with ❤️ and ☕ by Wallace — showcasing senior front-end engineering fundamentals.
