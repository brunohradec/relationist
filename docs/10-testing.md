# Testing

## Tests as documentation

Tests are the specification of the code.
A developer should learn what a piece of code does by reading its tests, without reading the code itself.
So a test must be clear and easy to read first, and short second.

Write tests that are useful: each one checks a behaviour that matters to a user or to other code.

## Names

Name the `describe` block after what is tested, and each test after the behaviour it checks.
Write the test name as a sentence that states what happens.

✅ Do:

```ts
describe('calculateCartTotal', () => {
  it('adds up the price times the quantity of every item', () => {
    // ...
  });

  it('returns 0 for an empty cart', () => {
    // ...
  });
});
```

❌ Don't:

```ts
describe('pricing', () => {
  it('works', () => {
    // ...
  });

  it('test 2', () => {
    // ...
  });
});
```

***Why:*** The list of test names is the specification.
When a test fails, its name says which behaviour broke.

## Test body

Each test checks one behaviour.
Split the body into three parts, separated by a blank line:

1. set up the data
2. run the code
3. check the result

Keep the values that matter visible in the test.

✅ Do:

```ts
it('adds up the price times the quantity of every item', () => {
  const items = [
    { id: '1', name: 'Mug', price: 10, quantity: 2 },
    { id: '2', name: 'Plate', price: 5, quantity: 1 },
  ];

  const total = calculateCartTotal(items);

  expect(total).toBe(25);
});
```

❌ Don't:

```ts
it('adds up the price times the quantity of every item', () => {
  expect(calculateCartTotal(buildCart())).toBe(EXPECTED_TOTAL);
});
```

***Why:*** The reader sees why the result is 25 without opening another file.

## Behaviour, not implementation

Test what the code does, not how it does it.
Test a component the way a user uses it: find elements by their role and label, and interact with them.

✅ Do:

```tsx
it('shows an error when the card number is too short', async () => {
  render(<PaymentForm />);

  await userEvent.type(screen.getByRole('textbox', { name: 'Card number' }), '4242');
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));

  expect(await screen.findByText('Card number must have 16 digits')).toBeInTheDocument();
});
```

❌ Don't:

```tsx
it('validates the card number', async () => {
  const { container } = render(<PaymentForm />);

  const input = container.querySelector('input[name="cardNumber"]');
  // ...
  expect(mockValidateCardNumber).toHaveBeenCalledWith('4242');
});
```

***Why:*** A test tied to the implementation breaks when the code is refactored, even if it still works.
A test of behaviour breaks only when the behaviour breaks.

## What to test

- **Pure logic in `model/`:** test it directly, without rendering anything
- **Components:** test what the user sees and does
- **Schemas:** test the rules a schema sets, such as a card number having 16 digits, so a change to a rule can't go unnoticed
- **Libraries:** don't test that a library works, such as whether Zod's `length` checks length correctly

## Test utilities

Generic test utilities, helpers and fixtures go in `src/testing/`.
Ones used by a single slice stay in that slice, next to its tests.
