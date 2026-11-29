# Forms

Next: [Testing](10-testing.md)

## Building a form

Forms are built with React Hook Form and validated with a Zod schema.
Name the schema `<Form>Schema`, such as `PaymentFormSchema`, and keep it in the slice's `model/schemas.ts`.
Connect it to the form with `zodResolver`.

```tsx
// features/checkout-payments/ui/PaymentForm.tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

export function PaymentForm() {
  const form = useForm({
    resolver: zodResolver(PaymentFormSchema),
    defaultValues: emptyPaymentFormInput(),
  });

  function handleSubmit(data: PaymentFormOutput) {
    // ...
  }

  return <form onSubmit={form.handleSubmit(handleSubmit)}>...</form>;
}
```

Don't validate fields by hand in the component.

***Why:*** The schema holds every rule in one place, and React Hook Form shows its errors on the right fields.
The same schema can be tested without rendering the form.

## Values before and after parsing

A schema with `transform` changes values while it parses them.
So a form has two types:

- **Input:** what the fields hold while the user types. Get it with `z.input`.
- **Output:** what the schema returns after parsing. Get it with `z.output`.

For example, an input field always holds a string, but the expiry month should be submitted as a number:

```ts
// features/checkout-payments/model/schemas.ts
export const PaymentFormSchema = z.object({
  holderName: z.string().min(1),
  cardNumber: z.string().length(16),
  expiryMonth: z
    .string()
    .regex(/^(0[1-9]|1[0-2])$/)
    .transform(Number),
});

export type PaymentFormInput = z.input<typeof PaymentFormSchema>; // expiryMonth: string
export type PaymentFormOutput = z.output<typeof PaymentFormSchema>; // expiryMonth: number
```

Use `PaymentFormInput` for anything that fills the fields, such as default values.
Use `PaymentFormOutput` for the submit handler, which receives the parsed data.

***Why:*** Using one type for both is wrong on one side.
With only `PaymentFormOutput`, default values would need a number in a text field.
With only `PaymentFormInput`, the submit handler would get a string where the API expects a number.

## Default values

Pure form logic goes in the slice's `model/form.ts`, including the default values.
Every form gets two functions there:

- **`empty<Form>Input()`:** the values for a new item, with every field empty
- **`to<Form>Input(item)`:** turns a saved item into form input, for editing it

```ts
// features/checkout-payments/model/form.ts
export function emptyPaymentFormInput(): PaymentFormInput {
  return {
    holderName: '',
    cardNumber: '',
    expiryMonth: '',
  };
}

export function toPaymentFormInput(paymentMethod: SavedPaymentMethod): PaymentFormInput {
  return {
    holderName: paymentMethod.holderName,
    cardNumber: paymentMethod.cardNumber,
    expiryMonth: String(paymentMethod.expiryMonth).padStart(2, '0'),
  };
}
```

The same form can then create a new item or edit a saved one:

```tsx
const form = useForm({
  resolver: zodResolver(PaymentFormSchema),
  defaultValues: paymentMethod ? toPaymentFormInput(paymentMethod) : emptyPaymentFormInput(),
});
```

***Why:*** React Hook Form needs a default value for every field, or resetting the form doesn't work.
A saved item rarely has the same shape as the form input,
like the expiry month above, which is a number when saved and a string in the field.
Both functions keep this in one place, where it can be tested without rendering the form.

## Lists of fields

For a list of repeated fields, such as several gift cards, use `useFieldArray`.
Use the `id` it gives each item as the `key`, not the index.

✅ Do:

```tsx
const { fields, append, remove } = useFieldArray({ control: form.control, name: 'giftCards' });

return fields.map((field, index) => (
  <GiftCardField key={field.id} index={index} onRemove={() => remove(index)} />
));
```

❌ Don't:

```tsx
return fields.map((field, index) => (
  <GiftCardField key={index} index={index} onRemove={() => remove(index)} />
));
```

***Why:*** When an item is removed, the indexes of the items after it change.
React then matches the wrong values to the wrong fields.
The `id` stays with its item.
