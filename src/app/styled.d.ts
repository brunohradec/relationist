import "styled-components";
import type { theme } from "./theme";

type Theme = typeof theme;

// Lets styled components read the theme with its real types.
declare module "styled-components" {
    export interface DefaultTheme extends Theme {}
}
