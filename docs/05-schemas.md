# Schemas

Next: [Data and state](06-data-and-state.md)

## Defining schemas

Data shapes are defined with Zod schemas, in the slice's `model/schemas.ts`.
Name each schema `<Type>Schema`.

```ts
// entities/checkout-cart/model/schemas.ts
import { z } from 'zod';

export const CartItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number(),
  quantity: z.number().int().positive(),
});
```

A schema used by several features goes in an entity, such as `checkout-cart`.

## Types

Infer TypeScript types from the schema. Don't write them by hand.

✅ Do:

```ts
export type CartItem = z.infer<typeof CartItemSchema>;
```

❌ Don't:

```ts
export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};
```

***Why:*** A hand-written type is a second copy of the shape.
When the schema changes, the type can fall out of sync without any error.
An inferred type always matches the schema.

## Variants

When a schema is a variation of another, derive it with `omit`, `pick` or `extend`.
Write a new schema from scratch when the shapes are unrelated.

```ts
// features/checkout-payments/model/schemas.ts
export const PaymentMethodSchema = z.object({
  id: z.string(),
  holderName: z.string(),
  cardNumber: z.string(),
});

// A new payment method has no id until the backend saves it.
export const NewPaymentMethodSchema = PaymentMethodSchema.omit({ id: true });

export const SavedPaymentMethodSchema = PaymentMethodSchema.extend({
  isDefault: z.boolean(),
});
```

***Why:*** A field changed in the base schema changes in every variant.
Copies would each have to be found and updated.

## Field metadata

Put information about a field, such as its label or description, on the field with `.meta()`.

```ts
export const PaymentFormSchema = z.object({
  holderName: z.string().min(1).meta({ label: 'Name on card' }),
  cardNumber: z.string().length(16).meta({
    label: 'Card number',
    description: 'The 16 digits on the front of the card',
  }),
});
```

Read it back by calling `.meta()` without arguments:

```ts
PaymentFormSchema.shape.cardNumber.meta()?.label; // 'Card number'
```

***Why:*** The rules and the description of a field stay in one place,
so forms and other code don't keep their own list of labels.

## Backend quirks

Fix inconsistent backend data in the schema, so the rest of the app gets one clean shape.
For example, a backend that sends `null` or leaves out a field instead of sending an empty list:

✅ Do:

```ts
export const CartSchema = z.object({
  items: z
    .array(CartItemSchema)
    .nullish()
    .transform((items) => items ?? []),
});

// Cart['items'] is always CartItem[]
export type Cart = z.infer<typeof CartSchema>;
```

❌ Don't:

```tsx
export function CartSummary({ cart }: CartSummaryProps) {
  const items = cart.items ?? [];

  // ...
}
```

***Why:*** A quirk handled in the schema is handled once.
Handled in components, every component has to remember it, and the one that forgets breaks.

## Parsing API data

Parse data with its schema when it is received from the API and before it is sent.
Do this in the request functions in the slice's `api/` folder.

```ts
// features/checkout-payments/api/queries.ts
async function fetchPaymentMethods() {
  const data = await apiClient.get('/payment-methods');
  return z.array(SavedPaymentMethodSchema).parse(data);
}

async function createPaymentMethod(paymentMethod: NewPaymentMethod) {
  const body = NewPaymentMethodSchema.parse(paymentMethod);
  return apiClient.post('/payment-methods', body);
}
```

***Why:*** TypeScript types are not checked while the app runs.
Without parsing, a wrong response passes silently and breaks a component far from its cause.
Parsing fails at the API boundary with an error that names the wrong field.
Parsing before sending also removes fields the backend doesn't expect.
