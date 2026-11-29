# Code style

Next: [Components](03-components.md)

## Formatting and linting

Prettier formats the code and ESLint checks it.
Don't format by hand or discuss in review anything these tools already handle.
This document covers only what tools can't check.

## Naming

***Why:*** Shared words let developers, designers and the business understand each other.
A made-up or inconsistent name means nothing outside the code and has to be translated every time.

- **Booleans:** prefixed with `is`, `has`, `can` or `should` (e.g. `isOpen`, `hasError`)
- **Callback props:** `on<Event>` (e.g. `onConfirm`)
- **Handler functions:** `handle<Event>` (e.g. `handleConfirm`)
- **Hooks:** `use<Thing>` (e.g. `useCart`)
- **Module-level constants:** UPPER_SNAKE_CASE (e.g. `MAX_UPLOAD_SIZE`)
- **Types:** PascalCase with no `I` prefix (e.g. `User`, not `IUser`)
- **Props types:** `<Component>Props` (e.g. `PriceProps`)
- **Generic type parameters:** `T` when there is one obvious parameter, otherwise `T<Name>` (e.g. `TData`, `TError`)
- **Zod schemas:** `<Type>Schema` (e.g. `CreateUserSchema`)
- **Files:** PascalCase for components (e.g. `PaymentForm.tsx`), camelCase for everything else (e.g. `queries.ts`, `pricing.ts`)

Name things for what they are, using the words the business uses.
If the business says "order", the code says `order`, not `purchase`, `cart` or `transaction`.
Use the same word for the same thing everywhere, in code, in the UI and in conversations.

## Functions and exports

Declare components, hooks and top-level functions with `function`.
Use arrow functions for inline callbacks.

## Exports

Use named exports only. Don't use `export default`.

***Why:*** A named export has the same name everywhere it is imported, so it is easy to search for and rename.

## Control flow

Return early instead of nesting `if` and `else`.

Don't nest ternaries. Use `if` statements or a separate variable instead.

## Types

### Types and interfaces

Use `type` by default.

```ts
type PriceProps = {
  amount: number;
  currency?: string;
};
```

***Why:*** Unions and types inferred from Zod schemas can only be written with `type`.
Using `type` everywhere means there is one way to declare a type, not two.

Use `interface` only in cases where it has to be used, like to add fields to a 
type you don't own, such as a global or a library type. Only an interface can merge 
with an existing declaration.

### Enums

Don't use `enum`. Use a union of string literals.

```ts
type OrderStatus = 'pending' | 'paid' | 'shipped';
```

### any and unknown

Don't use `any`. Use `unknown` and always narrow it, for example by parsing it with a Zod schema.

Avoid `as` casts and `!` non-null assertions. They tell the compiler to trust you instead of checking the code.

## Comments

Make the meaning obvious from the code first, through clear names and simple structure.
Write a comment only when the code cannot say it on its own.

A comment explains why, not what. Keep it short.
Write separate short sentences. Never use em dashes, and never join sentences with a semicolon.

Use `//` for single-line comments and `/* */` for multi-line comments.

✅ Do:

```ts
const canEdit = user.role === 'admin' || order.ownerId === user.id;

if (canEdit) {
```

❌ Don't:

```ts
// Check if the user can edit the order
if (user.role === 'admin' || order.ownerId === user.id) {
```

***Why:*** A well-named variable says the same thing as the comment, and it can't go out of date.

✅ Do:

```ts
// The payment provider blocks the card after 3 failed attempts.
const MAX_PAYMENT_RETRIES = 3;
```

❌ Don't:

```ts
// Set max retries to 3
const MAX_PAYMENT_RETRIES = 3;
```

### Doc comments

Write a `/** */` doc comment on a component or function only when its name doesn't say enough already.
The same rules apply as for other comments.

```tsx
/** Shows the price in EUR until the user's exchange rate is loaded. */
export function Price({ amount }: PriceProps) {
```
