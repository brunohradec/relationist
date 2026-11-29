import styled from "styled-components";

// The page fills the window so the family tree can take the space left below the file input.
export const HomePageViewLayout = styled.main`
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.spacing.md};
    height: 100vh;
    padding: ${({ theme }) => theme.spacing.md};
`;
