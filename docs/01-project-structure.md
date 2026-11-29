# Project structure

Next: [Code style](02-code-style.md)

## Stack

- **Language:** TypeScript
- **UI:** React
- **Routing and URL state:** React Router
- **Server state:** TanStack Query
- **Shared client state:** Zustand
- **Forms:** React Hook Form
- **Schemas and validation:** Zod
- **Styling:** styled-components
- **Formatting and linting:** Prettier, ESLint

## Layers

The code follows Feature-Sliced Design (FSD). It is split into layers,
and each layer imports only from the layers below it.

This keeps dependencies flowing in one direction. Lower layers never depend on higher ones,
so changing a higher layer cannot break a lower one.

```
src/
├── app/        # entry wiring: app-wide providers, router config, theme config
├── pages/      # route targets that compose widgets and features into screens
├── widgets/    # UI blocks that combine several features and are reused across pages: site-header
├── features/   # user-facing capabilities: auth-login, checkout-payments, product-search
├── entities/   # domain concepts used by several features: user, product, checkout-cart
├── shared/     # code with no business knowledge: API client, UI kit, general utilities
└── testing/    # generic test utilities, helpers and fixtures (not feature-specific)
```

The layers from top to bottom:

`app` → `pages` → `widgets` → `features` → `entities` → `shared`

A layer imports only from the layers below it, never from the same layer or the ones above it.
For example, a feature can import from `entities` and `shared`,
but never from another feature, `pages` or `app`.

✅ Do:

```ts
// features/checkout-payments/ui/PaymentForm.tsx
import { useCart } from '@/entities/checkout-cart';
import { Button } from '@/shared/ui';
```

❌ Don't:

```ts
// features/checkout-payments/ui/PaymentForm.tsx
import { DeliveryPicker } from '@/features/checkout-delivery';
```

***Why:*** `checkout-delivery` is another feature on the same layer.
Features that import each other become tangled, so a change in one can break the other.
Shared code belongs in a lower layer, such as `entities` or `shared`.

## Widgets

A widget is a UI block that combines several features and is used on more than one page.
A site header with product search, a cart badge and a user menu is a typical example.

```tsx
// widgets/site-header/ui/SiteHeader.tsx
import { SearchBox } from '@/features/product-search';
import { CartBadge } from '@/features/checkout-cart';
import { UserMenu } from '@/features/auth-login';

export function SiteHeader() {
  return (
    <header>
      <SearchBox />
      <CartBadge />
      <UserMenu />
    </header>
  );
}
```

Where a reusable block goes depends on what it uses:

- **Combines several features:** a widget.
- **Uses only `entities` and `shared`:** a feature.
- **Has no business knowledge:** `shared/ui`.

Layouts follow the same rule. A layout with no business knowledge goes in `shared/ui`.
A layout that renders features or widgets is a widget.

Create a widget only when a second page needs the block.
Until then, keep it in the slice of the page that uses it.

❌ Don't:

```ts
// features/app-navigation/ui/Navigation.tsx
import { SearchBox } from '@/features/product-search';
```

***Why:*** A block that combines features cannot be a feature, because features never import each other.
It also cannot live in one page and be imported by another, because pages never import each other.
The `widgets` layer sits between them so both can stay independent.

## Slices

A slice is one folder under `pages/`, `widgets/`, `features/` or `entities/`.
It holds everything related to one capability or concept.

The internal structure of a slice, using a feature as an example:

```
features/
└── checkout-payments/
    ├── api/
    │   └── queries.ts                # query keys, query and mutation hooks
    ├── model/
    │   ├── schemas.ts                # Zod schemas and the types inferred from them
    │   ├── fees.ts                   # pure logic, grouped by topic
    │   ├── fees.test.ts              # tests for fees.ts
    │   ├── form.ts                   # default values and other pure form logic
    │   ├── store.ts                  # the Zustand store and its hooks
    │   └── hooks.ts                  # general hooks without JSX
    ├── ui/
    │   ├── PaymentForm.tsx           # a component
    │   ├── PaymentForm.styles.ts     # its styled components
    │   ├── PaymentForm.test.tsx      # its tests
    │   ├── PaymentMethodList.tsx
    │   ├── PaymentMethodList.styles.ts
    │   └── hooks.tsx                 # hooks that render JSX
    └── index.ts                      # the slice's public API
```

A slice has only the files it needs. Most slices have far fewer than this example.

If a slice belongs to a specific area of the app, its name starts with that area.
For example, a "payments" feature in the "checkout" area is named `checkout-payments`.

Generic slices that do not belong to any area get no prefix.
For example, the user entity is named just `user`.

### Hooks in a slice

A hook goes in the file that matches what it does:

- **Query and mutation hooks:** `api/queries.ts`
- **Zustand store hooks:** `model/store.ts`
- **Other general hooks (without JSX):** `model/hooks.ts`
- **Hooks that render JSX:** `ui/hooks.tsx`

Use `model/hooks.ts` only for a hook that has no other place in the structure.

***Why:*** A hook with JSX needs a `.tsx` file and depends on components, so it belongs with the UI.
A hook with only behaviour can be tested without rendering components, so it stays in `model/`.

## Public slice API

From outside a slice, import only from its `index.ts`, never from a file inside it.
The `index.ts` exports only what other slices need.

```ts
// features/checkout-payments/index.ts
export { PaymentForm } from './ui/PaymentForm';
export { usePaymentMethods } from './api/queries';
```

✅ Do:

```ts
import { PaymentForm } from '@/features/checkout-payments';
```

❌ Don't:

```ts
import { PaymentForm } from '@/features/checkout-payments/ui/PaymentForm';
```

***Why:*** It reaches into the slice's internals. This ties other code to the slice's file layout,
so moving or renaming a file inside the slice breaks code outside it.

## Import paths

Inside a slice, use relative imports. Across slices, use the `@/` alias, which points at `src/`.

```ts
// features/checkout-payments/ui/PaymentForm.tsx
import { usePaymentMethods } from '../api/queries';  // same slice
import { Button } from '@/shared/ui';                          // different slice
```

## Naming

- **Folders:** kebab-case (e.g. `checkout-payments`)
- **Widget, feature and entity slices:** `<area>-<name>` for area-specific, `<name>` for generic (e.g. `checkout-cart`, `user`)
- **Components:** PascalCase (e.g. `Cart.tsx`)
- **Pure logic files:** camelCase, named after the topic their functions share (e.g. `pricing.ts`, `form.ts`)
- **Styles:** styled components go next to the component that uses them and are named after it
  (e.g. `Cart.styles.ts` for `Cart.tsx`)
- **Tests:** named after the file they test (e.g. `Cart.test.tsx` for `Cart.tsx`)

## Route paths

Every route path the app uses is defined in the `ROUTES` object in `shared/routes/routes.ts`.
Related routes can be grouped by nesting them.

```ts
// shared/routes/routes.ts
export const ROUTES = {
  home: '/',
  login: '/login',
  checkout: {
    cart: '/checkout/cart',
    payments: '/checkout/payments',
    delivery: '/checkout/delivery',
  },
} as const;
```

Use `ROUTES` instead of writing paths as strings, so a path can be changed in one place.

## Page views

For each route, the router renders a thin view from `pages/`.
The view only reads the URL and renders widgets and features inside common wrappers, such as a layout.
It holds no logic of its own.

```tsx
// pages/login/ui/LoginPageView.tsx
import { LoginForm } from '@/features/auth-login';
import { PageLayout } from '@/shared/ui';

export function LoginPageView() {
  return (
    <PageLayout>
      <LoginForm />
    </PageLayout>
  );
}
```
