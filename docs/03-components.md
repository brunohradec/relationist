# Components

Next: [Styling](04-styling.md)

## Declaring components

Write each component as a named function declaration with a named export.
Name its props type `<Component>Props` and destructure the props in the signature.

✅ Do:

```tsx
// entities/checkout-cart/ui/CartItem.tsx
type CartItemProps = {
  name: string;
  quantity: number;
};

export function CartItem({ name, quantity }: CartItemProps) {
  return (
    <li>
      {name} × {quantity}
    </li>
  );
}
```

❌ Don't:

```tsx
const CartItem = (props: CartItemProps) => {
  return <li>{props.name} × {props.quantity}</li>;
};

export default CartItem;
```

***Why:*** A function declaration with a named export reads the same way in every file.
The component has one name everywhere it is used, so it is easy to search for and rename.
See [Code style](02-code-style.md) for the general rules on functions and exports.

## Getting data

Components get their data from hooks, such as the query hooks in a slice's `api/queries.ts`.
They never call the API client themselves.

✅ Do:

```tsx
// features/checkout-payments/ui/PaymentMethodList.tsx
import { usePaymentMethods } from '../api/queries';

export function PaymentMethodList() {
  const { data: paymentMethods } = usePaymentMethods();

  // ...
}
```

❌ Don't:

```tsx
// features/checkout-payments/ui/PaymentMethodList.tsx
import { apiClient } from '@/shared/api';

export function PaymentMethodList() {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);

  useEffect(() => {
    apiClient.get('/payment-methods').then(setPaymentMethods);
  }, []);

  // ...
}
```

***Why:*** A component that fetches on its own skips caching, loading and error handling,
and every other component that needs the same data has to fetch it again.
A query hook does all of this in one place, and any component can reuse it.

## Component state

Use `useState` for UI state that only the component and its children need,
and that doesn't have to survive a reload or be shared through the URL.
For example:

- whether a dropdown, dialog or tooltip is open
- which section of an accordion is expanded
- which item is highlighted or being hovered
- the text in a search box before it is submitted

Don't copy data from somewhere else into `useState`.
Data from the backend, form values and URL parameters each have their own tool.
A copy goes out of date as soon as the original changes.

See [Data and state](06-data-and-state.md) for which tool holds each kind of state.

## Derived values

Compute a value that depends on props or state during render.
Don't store it in its own state and keep it in sync with an effect.

✅ Do:

```tsx
export function CartSummary({ items }: CartSummaryProps) {
  const total = calculateCartTotal(items);

  return <p>Total: {total}</p>;
}
```

❌ Don't:

```tsx
export function CartSummary({ items }: CartSummaryProps) {
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setTotal(calculateCartTotal(items));
  }, [items]);

  return <p>Total: {total}</p>;
}
```

***Why:*** The stored copy is wrong on the first render after `items` changes,
and the effect causes an extra render to fix it.
It also gives the same value two sources of truth that can drift apart.
A value computed during render is always correct.

Wrap the computation in `useMemo` only when it is measurably slow.

## Resetting a component

To reset a component's state when one of its inputs changes, give it a `key` with that input.
Don't reset the state in an effect.

✅ Do:

```tsx
// The note editor starts empty for each order.
<OrderNoteEditor key={order.id} orderId={order.id} />
```

❌ Don't:

```tsx
export function OrderNoteEditor({ orderId }: OrderNoteEditorProps) {
  const [note, setNote] = useState('');

  useEffect(() => {
    setNote('');
  }, [orderId]);

  // ...
}
```

***Why:*** When the `key` changes, React creates the component again with fresh state.
The effect only clears the state after a render with the old note,
and it must be updated every time a new piece of state is added.

## Keeping logic out of the markup

A component describes what is rendered.
Move logic that is not about rendering out of the JSX:

- **Event handling:** a named `handle<Event>` function inside the component
- **Reusable logic with hooks** (combining queries, store and local state): a custom hook, placed as described in [Hooks in a slice](01-project-structure.md#hooks-in-a-slice)
- **Pure logic** (calculations, formatting, mapping data): a function in the slice's `model/` folder, in a file with related functions

✅ Do:

```ts
// entities/checkout-cart/model/pricing.ts
export function calculateItemTotal(item: CartItem) {
  return item.price * item.quantity;
}

export function calculateCartTotal(items: CartItem[]) {
  return items.reduce((sum, item) => sum + calculateItemTotal(item), 0);
}
```

```tsx
// features/checkout-payments/ui/PaymentForm.tsx
import { calculateCartTotal } from '@/entities/checkout-cart';
import { Button } from '@/shared/ui';

export function PaymentForm({ items, onPay }: PaymentFormProps) {
  const total = calculateCartTotal(items);

  function handleSubmit() {
    onPay(total);
  }

  return <Button onClick={handleSubmit}>Pay {total}</Button>;
}
```

❌ Don't:

```tsx
export function PaymentForm({ items, onPay }: PaymentFormProps) {
  return (
    <Button
      onClick={() =>
        onPay(items.reduce((sum, item) => sum + item.price * item.quantity, 0))
      }
    >
      Pay {items.reduce((sum, item) => sum + item.price * item.quantity, 0)}
    </Button>
  );
}
```

***Why:*** Logic in the JSX is hard to read, can't be reused and can't be tested on its own.
A pure function in `model/` can be tested without rendering anything,
and the component stays focused on what it shows.
