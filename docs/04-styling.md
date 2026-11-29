# Styling

Next: [Schemas](05-schemas.md)

## Styled components

Styles are written with styled-components, in a separate file next to the component.
The file is named after the component, such as `PaymentForm.styles.ts` for `PaymentForm.tsx`.

Don't write CSS in the component file, either with the `style` prop or by defining styled components there.

***Why:*** Keeping CSS out of the JSX means the component file shows only structure and logic,
and the styles file shows only the look.

### Naming

Name each styled component after the component it belongs to, followed by its role.

```ts
// features/auth-login/ui/LoginForm.styles.ts
export const LoginFormHeader = styled.header`
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

export const LoginFormActions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
`;
```

```tsx
// features/auth-login/ui/LoginForm.tsx
import { LoginFormActions, LoginFormHeader } from './LoginForm.styles';

export function LoginForm() {
  return (
    <form>
      <LoginFormHeader>...</LoginFormHeader>
      <LoginFormActions>...</LoginFormActions>
    </form>
  );
}
```

***Why:*** The name shows where a styled component belongs and what it is for,
and it can't be confused with a real component or a styled component from another file.

## Theme

The app-wide look is defined once, in the theme in `app/theme.ts`.
It holds the colors, fonts, font sizes, spacing, breakpoints and other shared values.

```ts
// app/theme.ts
export const theme = {
  colors: {
    primary: '#0052cc',
    text: '#172b4d',
    danger: '#de350b',
  },
  fonts: {
    body: "'Inter', sans-serif",
  },
  spacing: {
    sm: '0.5rem',
    md: '1rem',
  },
} as const;
```

The theme is provided to the whole app with styled-components' `ThemeProvider` in `app/`.
Styled components read it from their props, so no layer has to import `app/`.

Use theme values instead of hardcoding colors, fonts, spacing, etc.

✅ Do:

```ts
export const PaymentFormError = styled.p`
  color: ${({ theme }) => theme.colors.danger};
  margin-top: ${({ theme }) => theme.spacing.sm};
`;
```

❌ Don't:

```ts
export const PaymentFormError = styled.p`
  color: #de350b;
  margin-top: 0.5rem;
`;
```

***Why:*** A value written by hand has to be found and changed in every file when the design changes,
and it drifts from the rest of the app over time.
A theme value is changed in one place.

## Units

Use `rem` for sizes, such as font sizes, spacing and widths.
Use `px` only for things that should not grow with the text size, such as borders and outlines.

✅ Do:

```ts
export const CartItemCard = styled.div`
  padding: ${({ theme }) => theme.spacing.md};
  max-width: 20rem;
  border: 1px solid ${({ theme }) => theme.colors.text};
`;
```

❌ Don't:

```ts
export const CartItemCard = styled.div`
  padding: 16px;
  max-width: 320px;
  border: 0.0625rem solid ${({ theme }) => theme.colors.text};
`;
```

***Why:*** `rem` sizes follow the font size the user sets in their browser, so the layout grows with the text.
Sizes in `px` stay the same, so larger text can overflow or crowd them.
A border is decoration, so it should stay thin at any text size.
