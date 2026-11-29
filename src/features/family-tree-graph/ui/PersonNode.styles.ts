import styled from "styled-components";

// The node's size is set by the layout, so the box fills it.
export const PersonNodeBox = styled.div`
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    overflow: hidden;
    padding: ${({ theme }) => theme.spacing.sm};
    border: 1px solid ${({ theme }) => theme.colors.border};
`;
