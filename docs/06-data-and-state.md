# Data and state

Next: [Forms](07-forms.md)

## Where state lives

Each kind of state has one tool that holds it:

- **Data from the backend (server state):** TanStack Query, such as the saved payment methods
- **Client state shared across components:** a Zustand store, such as whether the cart drawer is open
- **Form state:** React Hook Form, such as the values in the payment form
- **Local UI state of a component:** `useState`, such as whether a dropdown is open
- **URL state:** React Router, such as the current checkout step or a search filter

Put state in the URL when it should survive a reload or be shared with a link.

Don't copy state from one tool into another.

❌ Don't:

```tsx
const { data: paymentMethods } = usePaymentMethods();
const setPaymentMethods = usePaymentStore((state) => state.setPaymentMethods);

useEffect(() => {
  if (paymentMethods) setPaymentMethods(paymentMethods);
}, [paymentMethods, setPaymentMethods]);
```

***Why:*** The copy goes out of date when the original changes, and the app shows two different answers.
Read the state from the tool that holds it.

## Derived state

A value computed from other state is computed when it is read, not stored.
In a component, compute it during render, as described in [Derived values](03-components.md#derived-values).
In a store, compute it in the selector.

***Why:*** A stored value must be updated every time its source changes.
When one update is missed, the two disagree.

## Queries

Queries and mutations go in the slice's `api/queries.ts`.
Every request goes through the API client from `shared/api`.

### Query keys

Each slice exports a query key factory from `api/queries.ts`.
It is an object that builds all of the slice's query keys in one place.

```ts
// features/checkout-payments/api/queries.ts
export const paymentMethodKeys = {
  all: ['payment-methods'] as const,
  list: () => [...paymentMethodKeys.all, 'list'] as const,
  detail: (id: string) => [...paymentMethodKeys.all, 'detail', id] as const,
};
```

✅ Do:

```ts
queryKey: paymentMethodKeys.detail(id),
```

❌ Don't:

```ts
queryKey: ['payment-method', id],
```

***Why:*** A key written by hand can differ from the same key elsewhere by a typo.
The query then gets its own cache entry, and invalidating the right key misses it.
The factory also lets you invalidate a whole group, such as every key under `paymentMethodKeys.all`.

### Fetching data

Fetch data with a query hook.

```ts
// features/checkout-payments/api/queries.ts
export function usePaymentMethods() {
  return useQuery({
    queryKey: paymentMethodKeys.list(),
    queryFn: fetchPaymentMethods,
  });
}
```

If the request needs a value that is not loaded yet, pass `skipToken` as the `queryFn` until it is.
The query waits and runs as soon as the value is there.

```ts
// features/checkout-delivery/api/queries.ts
export function useDeliveryOptions(cartId: string | undefined) {
  return useQuery({
    queryKey: deliveryKeys.options(cartId),
    queryFn: cartId ? () => fetchDeliveryOptions(cartId) : skipToken,
  });
}
```

***Why:*** `skipToken` narrows `cartId` to a string, so no `!` assertion is needed.

## Mutations

### Shared behaviour in the hook

A mutation hook does what every caller needs.
It reports failures and refreshes the affected data by invalidating its query keys.

```ts
// features/checkout-payments/api/queries.ts
export function useCreatePaymentMethod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPaymentMethod,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: paymentMethodKeys.all }),
  });
}
```

Invalidating a key marks its fetched data as stale.
Queries on screen fetch again immediately, and the others fetch when they are next used.

### Screen-specific behaviour

What one screen does after a success goes in its `mutate` call.
For example, navigating away or showing a message.

✅ Do:

```tsx
// features/checkout-payments/ui/PaymentForm.tsx
const createPaymentMethod = useCreatePaymentMethod();
const navigate = useNavigate();

function handleSubmit(data: PaymentFormOutput) {
  createPaymentMethod.mutate(data, {
    onSuccess: () => navigate(ROUTES.checkout.delivery),
  });
}
```

❌ Don't:

```ts
export function useCreatePaymentMethod() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: createPaymentMethod,
    onSuccess: () => navigate(ROUTES.checkout.delivery),
  });
}
```

***Why:*** The hook is reused by screens that go to different places after a success.
Behaviour in the hook happens for every caller, so it must be right for all of them.

## Stores

A store lives in the slice's `model/store.ts`.
Use a store only for client state that several components share and that no other tool holds.

```ts
// features/checkout-cart/model/store.ts
type CartDrawerState = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
};

export const useCartDrawerStore = create<CartDrawerState>()((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}));
```

Read the store with a selector that returns only what the component needs.

✅ Do:

```ts
const isOpen = useCartDrawerStore((state) => state.isOpen);
```

❌ Don't:

```ts
const { isOpen } = useCartDrawerStore();
```

***Why:*** A component re-renders when the value its selector returns changes.
Without a selector, it re-renders on every change to the store, even ones it doesn't use.
