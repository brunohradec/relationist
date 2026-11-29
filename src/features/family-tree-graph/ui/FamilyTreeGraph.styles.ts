import styled from "styled-components";

// React Flow fills its parent, so the parent needs a height.
// React Flow reads its colors from these variables, so they come from the theme.
export const FamilyTreeGraphCanvas = styled.div`
    flex: 1;
    min-height: 0;
    --xy-background-color: ${({ theme }) => theme.colors.background};
    --xy-node-color: ${({ theme }) => theme.colors.text};
    --xy-edge-stroke: ${({ theme }) => theme.colors.border};
    --xy-handle-background-color: ${({ theme }) => theme.colors.border};
`;
