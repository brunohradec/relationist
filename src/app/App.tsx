import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider } from "react-router";
import { ThemeProvider } from "styled-components";
import { HomePageView } from "@/pages/home";
import { ROUTES } from "@/shared/routes";
import { GlobalStyle } from "./GlobalStyle";
import { theme } from "./theme";

const queryClient = new QueryClient();

const router = createBrowserRouter([
    { path: ROUTES.home, element: <HomePageView /> },
]);

export function App() {
    return (
        <ThemeProvider theme={theme}>
            <GlobalStyle />
            <QueryClientProvider client={queryClient}>
                <RouterProvider router={router} />
            </QueryClientProvider>
        </ThemeProvider>
    );
}
